import { googleJson } from "./google.mjs";
import { addDays, parseDay } from "./periodes.mjs";

const site = "https://www.atelierzadar.fr";

/** Une source renvoie toujours `ok` avec des données réelles, ou `absent` avec la raison. */
export const available = (data, note) => ({ status: "ok", data, ...(note ? { note } : {}) });
export const unavailable = (reason) => ({ status: "absent", reason });

const get = (fetcher, url, options = {}) =>
  fetcher(url, { redirect: "manual", signal: AbortSignal.timeout(20_000), ...options });

// --- Site -------------------------------------------------------------------

export async function siteHealth({ fetcher }) {
  const sitemap = await get(fetcher, `${site}/sitemap.xml`);
  if (!sitemap.ok) throw new Error(`plan du site inaccessible (${sitemap.status})`);
  const urls = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  const pages = await Promise.all(
    urls.map(async (url) => {
      const started = performance.now();
      try {
        const response = await get(fetcher, url);
        const html = await response.text();
        return { url, status: response.status, ms: Math.round(performance.now() - started), html };
      } catch {
        return { url, status: 0, ms: null, html: "" };
      }
    }),
  );
  const closed = await Promise.all(
    ["/studio", "/api/media", "/media-manifest.json"].map(
      async (path) => [401, 403, 503].includes((await get(fetcher, site + path)).status),
    ),
  );
  const times = pages.flatMap(({ ms }) => (ms === null ? [] : [ms])).sort((a, b) => a - b);
  return available({
    pageCount: pages.length,
    failures: pages.filter(({ status }) => status !== 200).map(({ url, status }) => ({ url, status })),
    medianMs: times.length ? times[Math.floor(times.length / 2)] : null,
    studioClosed: closed.every(Boolean),
    legalIncomplete: pages.some(
      ({ url, html }) => url.endsWith("/mentions-legales") && /Informations à compléter|Mentions en cours de mise à jour/.test(html),
    ),
  });
}

export async function pageSpeed({ fetcher, env }) {
  if (!env.ZADAR_PAGESPEED_KEY) return unavailable("Clé Google PageSpeed (gratuite) non configurée.");
  const query = new URLSearchParams({ url: `${site}/`, strategy: "mobile", key: env.ZADAR_PAGESPEED_KEY });
  for (const category of ["performance", "seo", "accessibility"]) query.append("category", category);
  const response = await fetcher(
    `https://www.googleapis.com/pagespeedonline/v5/runPagespeed?${query}`,
    { signal: AbortSignal.timeout(50_000) },
  );
  if (!response.ok) throw new Error(`PageSpeed a répondu ${response.status}`);
  const { categories } = (await response.json()).lighthouseResult;
  const score = (name) => Math.round(categories[name].score * 100);
  return available({ performance: score("performance"), seo: score("seo"), accessibility: score("accessibility") });
}

// Préparation du site à la lecture par les moteurs d'IA. Ce n'est pas une mesure de citations.
export async function geoReadiness({ fetcher }) {
  const [robots, home, llms] = await Promise.all(
    ["/robots.txt", "/", "/llms.txt"].map((path) => get(fetcher, site + path)),
  );
  const [rules, html] = await Promise.all([robots.text(), home.text()]);
  if (!robots.ok || !home.ok) throw new Error("page d’accueil ou robots.txt inaccessible");
  return available({
    crawlersAllowed: !/^disallow:\s*\/\s*$/im.test(rules),
    structuredData: html.includes("application/ld+json"),
    llmsFile: llms.status === 200,
  });
}

// --- Google -----------------------------------------------------------------

const withGoogle = (variable, label, read) => async (context) => {
  const { env } = context;
  if (!env.ZADAR_GOOGLE_CLIENT_EMAIL || !env.ZADAR_GOOGLE_PRIVATE_KEY || !env[variable]) {
    return unavailable(`${label} non connecté.`);
  }
  return read(context, await context.google());
};

export const searchConsole = withGoogle("ZADAR_GSC_SITE", "Google Search Console", async (context, token) => {
  const { period, env, fetcher } = context;
  // Search Console publie avec environ trois jours de retard : le quotidien lit sept jours consolidés.
  const end = period.kind === "mensuel" ? period.end : addDays(period.today, -4);
  const range = period.kind === "mensuel" ? period : { start: addDays(end, -6), end };
  const previous =
    period.kind === "mensuel" ? period.previous : { start: addDays(end, -13), end: addDays(end, -7) };
  const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(env.ZADAR_GSC_SITE)}/searchAnalytics/query`;
  const query = (dates, extra = {}) =>
    googleJson(url, token, fetcher, { startDate: dates.start, endDate: dates.end, ...extra });
  const [current, before, queries] = await Promise.all([
    query(range),
    query(previous),
    query(range, { dimensions: ["query"], rowLimit: 5 }),
  ]);
  const totals = (result) => {
    const row = result.rows?.[0];
    return { clicks: row?.clicks ?? 0, impressions: row?.impressions ?? 0, position: row?.position ?? null };
  };
  return available({
    range: { start: range.start, end: range.end },
    current: totals(current),
    previous: totals(before),
    queries: (queries.rows ?? []).map(({ keys, clicks, impressions }) => ({ query: keys[0], clicks, impressions })),
  });
});

const aiSources = "chatgpt|openai|perplexity|gemini|copilot|claude|mistral";

export const traffic = withGoogle("ZADAR_GA4_PROPERTY", "Mesure d’audience (Google Analytics 4)", async (context, token) => {
  const { period, env, fetcher } = context;
  const url = `https://analyticsdata.googleapis.com/v1beta/properties/${encodeURIComponent(env.ZADAR_GA4_PROPERTY)}:runReport`;
  const metrics = ["activeUsers", "sessions", "screenPageViews"].map((name) => ({ name }));
  const report = (dates, extra = {}) =>
    googleJson(url, token, fetcher, { dateRanges: [{ startDate: dates.start, endDate: dates.end }], metrics, ...extra });
  const [current, before, ai] = await Promise.all([
    report(period),
    report(period.previous),
    report(period, {
      dimensionFilter: {
        filter: { fieldName: "sessionSource", stringFilter: { matchType: "PARTIAL_REGEXP", value: aiSources } },
      },
    }),
  ]);
  const totals = (result) => {
    const [users = 0, sessions = 0, views = 0] = (result.rows?.[0]?.metricValues ?? []).map(({ value }) => Number(value));
    return { users, sessions, views };
  };
  return available({ current: totals(current), previous: totals(before), aiSessions: totals(ai).sessions });
});

// --- Classeur commercial (Google Sheets) --------------------------------------

const plain = (value) =>
  String(value ?? "").trim().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[’']/g, " ").toLowerCase();

export const sheetColumns = {
  "Demandes site": ["Référence", "Date", "Localisation", "Travaux", "Budget", "Envoi", "Suivi", "À rappeler le"],
  Prospects: ["Date", "Entreprise", "Contact", "Source", "Statut", "Prochaine action", "Échéance"],
  Prospection: ["Date", "Entreprise", "Canal", "Type", "Traité"],
  Devis: ["Date", "Client", "Projet", "Montant HT", "Étape", "Prochaine action", "Échéance"],
  LinkedIn: ["Date", "Publication", "Impressions", "Réactions", "Commentaires", "Partages"],
  "Appels d'offres privés": ["Date", "Donneur d'ordre", "Objet", "Lieu", "Échéance", "Lien"],
};

/** Transforme un onglet en objets, avec des colonnes reconnues par leur titre. */
export function sheetRows(tab, values) {
  const [header = [], ...lines] = values ?? [];
  const positions = sheetColumns[tab].map((column) => {
    const index = header.findIndex((title) => plain(title) === plain(column));
    if (index < 0) throw new Error(`colonne « ${column} » absente de l’onglet « ${tab} »`);
    return [column, index];
  });
  return lines
    .filter((line) => line.some((cell) => String(cell).trim()))
    .map((line) => Object.fromEntries(positions.map(([column, index]) => [column, String(line[index] ?? "").trim()])));
}

// Une valeur illisible reste inconnue (`null`) : elle n'est jamais comptée comme zéro.
export function amount(value) {
  let text = String(value ?? "").replace(/[\s\u00a0\u202f€]/g, "");
  text = text.includes(",") ? text.replaceAll(".", "").replace(",", ".") : text.replace(/\.(?=\d{3}(\D|$))/g, "");
  return /^-?\d+(\.\d+)?$/.test(text) ? Number(text) : null;
}

const sheet = (tab, summarize) =>
  withGoogle("ZADAR_SHEET_ID", "Classeur commercial", async (context, token) => {
    const { env, fetcher } = context;
    const range = encodeURIComponent(`'${tab.replaceAll("'", "''")}'!A:Z`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.ZADAR_SHEET_ID)}/values/${range}`;
    const rows = sheetRows(tab, (await googleJson(url, token, fetcher)).values);
    const undated = rows.filter((row) => !parseDay(row.Date)).length;
    return available(
      summarize(rows, context.period),
      undated ? `${undated} ligne(s) sans date lisible, non comptée(s) dans la période.` : undefined,
    );
  });

const inPeriod = (row, { start, end }) => {
  const day = parseDay(row.Date);
  return day !== null && day >= start && day <= end;
};
const due = (row, today) => {
  const day = parseDay(row["Échéance"]);
  return day !== null && day <= today;
};

const notCommercial = new Set(["indesirable", "essai", "doublon"]);

/** Demandes du formulaire, sans les essais ni les doublons : ni nom ni coordonnées dans le rapport, la référence suffit à les retrouver. */
export const siteRequests = sheet("Demandes site", (rows, period) => ({
  received: rows.filter((row) => inPeriod(row, period) && !notCommercial.has(plain(row.Suivi))),
  waiting: rows.filter((row) => ["", "a traiter"].includes(plain(row.Suivi))),
}));

export const leads = sheet("Prospects", (rows, period) => {
  const qualified = rows.filter((row) => plain(row.Statut) === "qualifie");
  return {
    added: rows.filter((row) => inPeriod(row, period)).length,
    qualified: qualified.filter((row) => inPeriod(row, period)),
    due: qualified.filter((row) => due(row, period.today)),
  };
});

export const outreach = sheet("Prospection", (rows, period) => {
  const type = (row) => plain(row.Type);
  const current = rows.filter((row) => inPeriod(row, period));
  return {
    sent: current.filter((row) => type(row) === "envoi").length,
    followUps: current.filter((row) => type(row) === "relance").length,
    replies: current.filter((row) => type(row) === "reponse"),
    waiting: rows.filter((row) => type(row) === "reponse" && plain(row["Traité"]) !== "oui"),
  };
});

const closedStages = new Set(["gagne", "perdu"]);

export const quotes = sheet("Devis", (rows, period) => {
  const open = rows.filter((row) => !closedStages.has(plain(row["Étape"])));
  const stages = new Map();
  for (const row of open) {
    const name = row["Étape"] || "Sans étape";
    const stage = stages.get(name) ?? { name, count: 0, total: 0, unknown: 0 };
    const value = amount(row["Montant HT"]);
    stage.count += 1;
    if (value === null) stage.unknown += 1;
    else stage.total += value;
    stages.set(name, stage);
  }
  return {
    received: rows.filter((row) => inPeriod(row, period)),
    stages: [...stages.values()],
    due: open.filter((row) => due(row, period.today)),
  };
});

export const linkedIn = sheet("LinkedIn", (rows, period) => {
  const range = period.kind === "mensuel" ? period : { start: addDays(period.end, -6), end: period.end };
  return {
    range: { start: range.start, end: range.end },
    posts: rows
      .filter((row) => inPeriod(row, range))
      .map((row) => {
        const interactions = [row["Réactions"], row.Commentaires, row.Partages].map(amount);
        return {
          title: row.Publication,
          impressions: amount(row.Impressions),
          interactions: interactions.includes(null) ? null : interactions.reduce((sum, value) => sum + value, 0),
        };
      }),
  };
});

export const privateTenders = sheet("Appels d'offres privés", (rows, period) => ({
  open: rows
    .map((row) => ({
      title: row.Objet,
      buyer: row["Donneur d'ordre"],
      deadline: parseDay(row["Échéance"]),
      url: row.Lien,
      isNew: inPeriod(row, period),
    }))
    .filter(({ deadline }) => deadline === null || deadline >= period.today),
}));

// --- Marchés publics (BOAMP, données ouvertes de la DILA) ------------------------

const departments = ["75", "77", "78", "91", "92", "93", "94", "95"];
const strongWords = ["menuiserie", "agencement", "ebenisterie", "sur mesure", "amenagement interieur", "renovation interieure"];
const searchWords = ["menuiserie", "agencement", "ébénisterie", "mobilier", "aménagement intérieur", "rénovation intérieure"];
const excluded = /mobiliers? urbains?|medical|hospitalier|demenagement|formation|archeologi|informatique|manutention|affichage|location/;
// La recherche du BOAMP est approximative (« mobilités » pour « mobilier ») : le mot exact est exigé ici.
const trade = /menuiserie|agencement|ebenisterie|mobilier|amenagements? interieur|renovations? interieure/;

export function tenderRelevance(title) {
  const text = plain(title);
  if (excluded.test(text) || !trade.test(text)) return null;
  // Les menuiseries extérieures (fenêtres, façades) sont moins proches du métier de l'atelier.
  const strong = !text.includes("menuiseries exterieures") && strongWords.some((word) => text.includes(word));
  return strong ? "forte" : "à étudier";
}

export async function publicTenders({ fetcher, period }) {
  const since = period.kind === "mensuel" ? period.start : addDays(period.today, -45);
  const query = new URLSearchParams({
    select: "idweb,objet,nomacheteur,dateparution,datelimitereponse,code_departement,url_avis",
    where: [
      `dateparution >= date'${since}'`,
      `datelimitereponse >= date'${period.today}'`,
      `code_departement in (${departments.map((code) => `"${code}"`).join(",")})`,
      `(${searchWords.map((word) => `search(objet,"${word}")`).join(" or ")})`,
    ].join(" and "),
    order_by: "datelimitereponse",
    limit: "100",
  });
  const response = await fetcher(
    `https://boamp-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/boamp/records?${query}`,
    { signal: AbortSignal.timeout(25_000) },
  );
  if (!response.ok) throw new Error(`le BOAMP a répondu ${response.status}`);
  const { results, total_count: total } = await response.json();
  const seen = new Set();
  const notices = results
    .map((notice) => ({
      title: notice.objet,
      buyer: notice.nomacheteur,
      published: notice.dateparution,
      deadline: notice.datelimitereponse.slice(0, 10),
      departments: [notice.code_departement].flat(),
      url: notice.url_avis,
      relevance: tenderRelevance(notice.objet),
      isNew:
        notice.dateparution >= period.start && (period.kind === "quotidien" || notice.dateparution <= period.end),
    }))
    // Un avis rectificatif reprend l'objet et l'acheteur : une seule ligne par consultation.
    .filter((notice) => {
      const key = plain(`${notice.buyer}|${notice.title}`);
      return notice.relevance && !seen.has(key) && seen.add(key);
    })
    .sort((a, b) => (a.relevance === b.relevance ? a.deadline.localeCompare(b.deadline) : a.relevance === "forte" ? -1 : 1));
  return available(
    { notices },
    total > results.length ? `${total} avis correspondent ; les ${results.length} premiers sont analysés.` : undefined,
  );
}

import { addDays } from "./periodes.mjs";
import { fairs } from "./salons.mjs";
import { available, tenderRelevance } from "./sources.mjs";

const plain = (value) =>
  String(value ?? "").normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/[’']/g, " ").toLowerCase();

// --- Marchés européens (TED, données ouvertes de l'Union européenne) -------------

// Menuiserie, cloisons, ébénisterie et mobilier d'agencement.
const cpv = "45420000 45421000 45421140 45421150 45421153 45422000 39150000 39151000 39153000 39154000 39156000";
const compact = (day) => day.replaceAll("-", "");

export async function europeanTenders({ fetcher, period }) {
  const since = period.kind === "mensuel" ? period.start : addDays(period.today, -45);
  const response = await fetcher("https://api.ted.europa.eu/v3/notices/search", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      query: `(classification-cpv IN (${cpv})) AND (buyer-country IN (FRA)) AND (notice-type IN (cn-standard cn-social cn-desg)) AND (publication-date>=${compact(since)}) SORT BY publication-date DESC`,
      fields: ["publication-number", "notice-title", "buyer-name", "publication-date", "deadline-receipt-tender-date-lot", "place-of-performance"],
      limit: 250,
      scope: "ACTIVE",
    }),
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw new Error(`TED a répondu ${response.status}`);
  const { notices, totalNoticeCount: total = notices.length } = await response.json();
  const text = (value) => {
    const chosen = value?.fra ?? Object.values(value ?? {})[0] ?? "";
    return Array.isArray(chosen) ? chosen.join(", ") : String(chosen);
  };
  const open = notices
    .map((notice) => {
      const deadlines = (notice["deadline-receipt-tender-date-lot"] ?? []).map((date) => date.slice(0, 10)).sort();
      const published = notice["publication-date"].slice(0, 10);
      const title = text(notice["notice-title"]).replace(/^France – /, "");
      return {
        title,
        buyer: text(notice["buyer-name"]),
        published,
        // Plusieurs lots : la première échéance encore ouverte.
        deadline: deadlines.find((date) => date >= period.today) ?? null,
        local: [notice["place-of-performance"] ?? []].flat().some((code) => code.startsWith("FR10")),
        url: `https://ted.europa.eu/fr/notice/-/detail/${notice["publication-number"]}`,
        relevance: tenderRelevance(title),
        isNew: published >= period.start && (period.kind === "quotidien" || published <= period.end),
      };
    })
    .filter(({ deadline, relevance }) => deadline && relevance)
    // Un même marché peut être publié deux fois sous deux numéros.
    .filter((notice, index, all) => all.findIndex(({ title, deadline }) => title === notice.title && deadline === notice.deadline) === index)
    .sort((a, b) => Number(b.local) - Number(a.local) || a.deadline.localeCompare(b.deadline));
  return available(
    { notices: open },
    total > notices.length ? `${total} avis correspondent ; les ${notices.length} plus récents sont analysés.` : undefined,
  );
}

// --- Entreprises à approcher (BODACC, données ouvertes de la DILA) ----------------

const departments = ["75", "77", "78", "91", "92", "93", "94", "95"];
const segments = [
  ["Hôtellerie", /\bhotel(s|lerie|liere?s?)?\b|residence hoteliere/],
  ["Promotion immobilière", /promotion immobiliere|marchands? de biens|promoteur/],
  ["Architecture", /architecte|architecture|decoration d interieur|maitrise d oeuvre/],
  ["Construction", /contractant general|construction de (maisons|batiments|logements)|entreprise generale/],
  ["Restauration", /restaurant|restauration (traditionnelle|sur place)|brasserie|bar a /],
];
const unrelated = /livraison de repas|livraison a domicile|logiciel|informatique|coursier|food ?truck|ambulant|tenue d un hotel de vente/;

export function prospectSegment(activity) {
  const text = plain(activity);
  return unrelated.test(text) ? null : (segments.find(([, words]) => words.test(text))?.[0] ?? null);
}

const parse = (value) => {
  try {
    return JSON.parse(value ?? "null");
  } catch {
    return null;
  }
};
const first = (value) => (Array.isArray(value) ? value[0] : value);

/** Sociétés uniquement : aucun entrepreneur individuel, aucun nom de dirigeant. */
export async function newCompanies({ fetcher, period }) {
  const query = new URLSearchParams({
    select: "id,dateparution,familleavis,commercant,ville,cp,registre,listepersonnes,listeetablissements,url_complete",
    where: [
      `dateparution >= date'${period.start}'`,
      `dateparution <= date'${period.kind === "mensuel" ? period.end : period.today}'`,
      `numerodepartement in (${departments.map((code) => `"${code}"`).join(",")})`,
      `familleavis in ("creation","immatriculation","vente")`,
      `(${["hôtel", "restaurant", "architecture", "architecte", "promotion immobilière", "marchand de biens", "contractant général"].map((word) => `search(listeetablissements,"${word}")`).join(" or ")})`,
    ].join(" and "),
    order_by: "dateparution desc",
    limit: "100",
  });
  const response = await fetcher(
    `https://bodacc-datadila.opendatasoft.com/api/explore/v2.1/catalog/datasets/annonces-commerciales/records?${query}`,
    { signal: AbortSignal.timeout(25_000) },
  );
  if (!response.ok) throw new Error(`le BODACC a répondu ${response.status}`);
  const { results, total_count: total } = await response.json();
  const seen = new Set();
  const companies = results
    .map((notice) => {
      const person = first(parse(notice.listepersonnes)?.personne);
      const activity = first(parse(notice.listeetablissements)?.etablissement)?.activite ?? "";
      return {
        name: person?.typePersonne === "pm" ? (person.denomination ?? notice.commercant) : null,
        id: first(notice.registre) ?? notice.id,
        segment: prospectSegment(activity),
        activity,
        city: [notice.cp, notice.ville].filter(Boolean).join(" "),
        date: notice.dateparution,
        // Une reprise de fonds de commerce s'accompagne plus souvent de travaux.
        event: notice.familleavis === "vente" ? "Reprise de fonds" : "Nouvelle société",
        url: notice.url_complete,
      };
    })
    .filter(({ name, segment, id }) => name && segment && !seen.has(id) && seen.add(id))
    .sort((a, b) => Number(b.event === "Reprise de fonds") - Number(a.event === "Reprise de fonds"));
  return available(
    { companies },
    total > results.length ? `${total} annonces correspondent ; les ${results.length} plus récentes sont analysées.` : undefined,
  );
}

// --- Salons professionnels ---------------------------------------------------------

/** Dates relevées à la main sur les sites officiels ; chaque site est recontrôlé pour repérer un changement. */
export async function tradeFairs({ fetcher, period }) {
  const horizon = addDays(period.today, 365);
  const upcoming = fairs
    .filter(({ end, start }) => end >= period.today && start <= horizon)
    .sort((a, b) => a.start.localeCompare(b.start));
  const checked = await Promise.all(
    upcoming.map(async (fair) => {
      const days = Math.round((Date.parse(fair.start) - Date.parse(period.today)) / 86_400_000);
      try {
        const response = await fetcher(fair.url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(12_000) });
        const page = (await response.text()).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
        return { ...fair, days, confirmed: response.ok && fair.proof ? page.includes(fair.proof) : null };
      } catch {
        return { ...fair, days, confirmed: null };
      }
    }),
  );
  return available({ fairs: checked });
}

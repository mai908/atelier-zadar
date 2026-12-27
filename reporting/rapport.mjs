import { googleToken } from "./google.mjs";
import { addDays, formatDay, reportPeriod } from "./periodes.mjs";
import * as sources from "./sources.mjs";

const readers = {
  health: sources.siteHealth,
  speed: sources.pageSpeed,
  geo: sources.geoReadiness,
  search: sources.searchConsole,
  traffic: sources.traffic,
  linkedIn: sources.linkedIn,
  leads: sources.leads,
  publicTenders: sources.publicTenders,
  privateTenders: sources.privateTenders,
  outreach: sources.outreach,
  quotes: sources.quotes,
};

export async function buildReport({ kind = "quotidien", now = new Date(), env = process.env, fetcher = fetch } = {}) {
  const period = reportPeriod(kind, now);
  let token;
  const context = { env, fetcher, period, google: () => (token ??= googleToken(env, fetcher, now)) };
  const entries = await Promise.all(
    Object.entries(readers).map(async ([name, read]) => {
      try {
        return [name, await read(context)];
      } catch (error) {
        // Une source en panne n'empêche pas les autres, et son échec reste visible dans le rapport.
        return [name, { status: "erreur", reason: `Collecte impossible : ${error.message}.` }];
      }
    }),
  );
  const data = Object.fromEntries(entries);
  return { period, generatedAt: now, data, priorities: priorities(data, period, env) };
}

const shorten = (text, length = 90) => (text.length > length ? `${text.slice(0, length - 1).trimEnd()}…` : text);

/** Actions déduites uniquement des données collectées, de la plus urgente à la moins urgente. */
export function priorities(data, period, env = {}) {
  const read = (name) => (data[name].status === "ok" ? data[name].data : null);
  const actions = [];
  const health = read("health");
  if (data.health.status === "erreur") actions.push("Vérifier le site : le contrôle technique n’a pas abouti.");
  if (health?.failures.length) actions.push(`Corriger ${health.failures.length} page(s) du site en erreur.`);
  if (health && !health.studioClosed) actions.push("Refermer l’accès au studio privé.");

  const quotes = read("quotes");
  for (const row of quotes?.due ?? []) {
    actions.push(`Devis ${row.Client} (${row.Projet}) : ${row["Prochaine action"] || "action à définir"}, échéance du ${row["Échéance"]}.`);
  }
  for (const row of read("outreach")?.waiting ?? []) actions.push(`Répondre à ${row.Entreprise} (${row.Canal}).`);
  for (const row of read("leads")?.due ?? []) {
    actions.push(`Prospect ${row.Entreprise} : ${row["Prochaine action"] || "action à définir"}.`);
  }
  const soon = addDays(period.today, 10);
  for (const notice of read("publicTenders")?.notices ?? []) {
    if (notice.relevance === "forte" && notice.deadline <= soon) {
      actions.push(`Décider d’une réponse avant le ${formatDay(notice.deadline)} : ${shorten(notice.title)} (${notice.buyer}).`);
    }
  }
  for (const tender of read("privateTenders")?.open ?? []) {
    if (tender.deadline && tender.deadline <= soon) {
      actions.push(`Décider d’une réponse avant le ${formatDay(tender.deadline)} : ${shorten(tender.title)} (${tender.buyer}).`);
    }
  }
  // Sur Vercel seulement : un poste local ne connaît pas la configuration de production.
  if (env.VERCEL && !env.ZADAR_CONTACT_WEBHOOK_URL) actions.push("Connecter le formulaire de devis : il ne transmet aucune demande.");
  if (health?.legalIncomplete) actions.push("Compléter les mentions légales, encore provisoires en ligne.");
  return { list: actions.slice(0, 7), more: Math.max(0, actions.length - 7) };
}

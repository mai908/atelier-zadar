import { googleToken } from "./google.mjs";
import { addDays, formatDay, reportPeriod } from "./periodes.mjs";
import * as sources from "./sources.mjs";
import { contactReady } from "../lib/contact.mjs";
import * as watch from "./veille.mjs";

const readers = {
  health: sources.siteHealth,
  speed: sources.pageSpeed,
  geo: sources.geoReadiness,
  search: sources.searchConsole,
  traffic: sources.traffic,
  linkedIn: sources.linkedIn,
  siteRequests: sources.siteRequests,
  leads: sources.leads,
  publicTenders: sources.publicTenders,
  europeanTenders: watch.europeanTenders,
  privateTenders: sources.privateTenders,
  companies: watch.newCompanies,
  fairs: watch.tradeFairs,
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
  for (const row of read("siteRequests")?.waiting ?? []) {
    actions.push(`Répondre à la demande ${row["Référence"]} : ${row.Travaux}, ${row.Localisation}${row["À rappeler le"] ? `, à rappeler le ${row["À rappeler le"]}` : ""}${row.Envoi.startsWith("Échec") ? " (e-mail non reçu, voir le classeur)" : ""}.`);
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
  for (const notice of read("europeanTenders")?.notices ?? []) {
    if (notice.local && notice.relevance === "forte" && notice.deadline <= soon) {
      actions.push(`Décider d’une réponse avant le ${formatDay(notice.deadline)} : ${shorten(notice.title)} (${notice.buyer}).`);
    }
  }
  for (const tender of read("privateTenders")?.open ?? []) {
    if (tender.deadline && tender.deadline <= soon) {
      actions.push(`Décider d’une réponse avant le ${formatDay(tender.deadline)} : ${shorten(tender.title)} (${tender.buyer}).`);
    }
  }
  // Sur Vercel seulement : un poste local ne connaît pas la configuration de production.
  if (env.VERCEL && !contactReady(env)) actions.push("Connecter le formulaire de devis : il ne peut transmettre aucune demande.");
  const fairs = read("fairs")?.fairs ?? [];
  for (const fair of fairs) {
    if (fair.days >= 0 && fair.days <= 21) actions.push(`Salon ${fair.name} (${fair.city}) dans ${fair.days} jour(s) : décider d’une visite.`);
  }
  const changed = fairs.filter(({ confirmed }) => confirmed === false).map(({ name }) => name);
  if (changed.length) actions.push(`Revérifier les dates de salon : ${changed.join(", ")}.`);
  if (health?.legalIncomplete) actions.push("Compléter les mentions légales, encore provisoires en ligne.");
  return { list: actions.slice(0, 7), more: Math.max(0, actions.length - 7) };
}

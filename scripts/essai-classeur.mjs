// Essai réel du classeur : npm run essai:classeur -- <clé.json> <lien du classeur>
// Inscrit trois demandes fictives, vérifie le résultat, puis efface uniquement ces lignes. La clé n'est jamais affichée.
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { workTypes } from "../lib/contact-fields.mjs";
import { contactReference } from "../lib/contact.mjs";
import { leadTab, registerContact, requestColumns, requestTab, sheetClient } from "../lib/register.mjs";
import { googleJson, googleToken } from "../reporting/google.mjs";
import { parisDay } from "../reporting/periodes.mjs";
import { leads, siteRequests } from "../reporting/sources.mjs";

export async function checkRegister(env, { fetcher = fetch, now = new Date(), log = console.log } = {}) {
  const results = [];
  const check = (label, ok) => { results.push(ok); log(`${ok ? "OK    " : "ÉCHEC "} ${label}`); };

  const open = await fetcher(`https://docs.google.com/spreadsheets/d/${encodeURIComponent(env.ZADAR_SHEET_ID)}/export?format=csv`, { redirect: "manual" });
  check("classeur fermé au public", open.status !== 200);
  if (open.status === 200) return false;

  const token = await googleToken(env, fetcher, now, "https://www.googleapis.com/auth/spreadsheets");
  const client = sheetClient(env, fetcher, token);
  await client.read();
  check("onglets et colonnes reconnus", true);

  const person = {
    fullName: "Client fictif", phone: "+33 1 99 00 00 01", email: `essai-${now.getTime()}@example.test`, location: "Paris",
    workType: workTypes[0], budget: "", description: "=1+1 Demande fictive, effacée automatiquement.",
  };
  const references = [contactReference(now), contactReference(now), contactReference(now), contactReference(now)];
  const [trial, first, repeat, second] = references;
  const save = (request, reference) => registerContact(request, reference, true, { env, fetcher, now });
  try {
    await save({ ...person, fullName: "TEST – ne pas traiter" }, trial);
    await save(person, first);
    await save(person, first);
    await save({ ...person, phone: "01 99 00 00 01", email: "autre@example.test" }, repeat);
    await save({ ...person, description: "Second projet fictif." }, second);

    const { requests, leads: cards } = await client.read();
    const row = (reference) => requests.rows.filter((line) => line["Référence"] === reference);
    const own = cards.rows.filter((line) => references.includes(line["Réf. synchro"]));
    check("chaque demande inscrite une seule fois", references.every((reference) => row(reference).length === 1));
    check("essai marqué « Essai », sans prospect", row(trial)[0]?.Suivi === "Essai" && !row(trial)[0]["Fiche prospect"]);
    check("demande identique marquée « Doublon »", row(repeat)[0]?.Suivi === "Doublon" && row(repeat)[0]["Doublon de"] === first);
    check("second projet du même client gardé, sur la même fiche", row(second)[0]?.Suivi === "À traiter" && own.length === 1);
    check("coordonnées complètes dans la fiche prospect", own[0]?.Contact === person.fullName && own[0]?.["E-mail"] === person.email && own[0]?.["Téléphone"] === person.phone);
    check("texte du visiteur jamais calculé comme une formule", row(first)[0]?.Description === person.description);
    check("date de rappel lisible", /^\d{2}\/\d{2}\/\d{4}$/.test(row(first)[0]?.["À rappeler le"] ?? ""));

    const today = parisDay(now);
    const context = { env, fetcher, google: async () => token, period: { kind: "quotidien", today, start: today, end: today } };
    const [report, commercial] = [(await siteRequests(context)).data, (await leads(context)).data];
    const seen = report.received.map((line) => line["Référence"]);
    check("rapport : ni essai ni doublon", seen.includes(first) && seen.includes(second) && !seen.includes(trial) && !seen.includes(repeat));
    check("rapport : ni nom ni coordonnées", !/Client fictif|example\.test|99 00 00 01/.test(JSON.stringify(report)));
    check("rapport : nouveau prospect compté", commercial.added >= 1);
  } finally {
    const { requests, leads: cards } = await client.read();
    const end = String.fromCharCode(64 + requestColumns.length);
    const ranges = [
      ...requests.rows.filter((line) => references.includes(line["Référence"])).map(({ line }) => `'${requestTab}'!A${line}:${end}${line}`),
      ...cards.rows.filter((line) => references.includes(line["Réf. synchro"])).flatMap(({ line }) =>
        // Seules les cellules écrites : les formules de la ligne restent en place.
        ["Date", "Entreprise", "Contact", "E-mail", "Téléphone", "Ville", "Source", "Type de projet", "Budget", "Statut", "Réf. synchro", "Synchro le"]
          .map((column) => `'${leadTab}'!${String.fromCharCode(65 + cards.positions[column])}${line}`)),
    ];
    if (ranges.length) {
      await googleJson(`https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.ZADAR_SHEET_ID)}/values:batchClear`, token, fetcher, { ranges });
    }
    const after = await client.read();
    check("lignes fictives effacées", ![...after.requests.rows.map((line) => line["Référence"]), ...after.leads.rows.map((line) => line["Réf. synchro"])].some((value) => references.includes(value)));
  }
  return results.every(Boolean);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [keyFile, link = ""] = process.argv.slice(2);
  const id = link.match(/\/d\/([\w-]+)/)?.[1] ?? link;
  if (!keyFile || !id) {
    console.error("Usage : npm run essai:classeur -- <clé.json> <lien du classeur>");
    process.exit(1);
  }
  try {
    const key = JSON.parse(await readFile(keyFile, "utf8"));
    const env = { ZADAR_SHEET_ID: id, ZADAR_GOOGLE_CLIENT_EMAIL: key.client_email, ZADAR_GOOGLE_PRIVATE_KEY: key.private_key };
    process.exitCode = (await checkRegister(env)) ? 0 : 1;
  } catch (error) {
    console.error(`Essai interrompu : ${error instanceof SyntaxError ? "clé illisible" : error.message}`);
    process.exitCode = 1;
  }
}

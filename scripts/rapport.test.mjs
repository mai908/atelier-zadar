import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import nodemailer from "nodemailer";
import { mailMessage, mailSettings } from "../reporting/envoi.mjs";
import { parisHour, parseDay, reportPeriod } from "../reporting/periodes.mjs";
import { buildReport } from "../reporting/rapport.mjs";
import { renderHtml, renderText } from "../reporting/rendu.mjs";
import { amount, sheetColumns, sheetRows, tenderRelevance } from "../reporting/sources.mjs";

const now = new Date("2026-12-27T07:00:00Z");
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

const tabs = {
  Prospects: [["27/11/2026", "Ancien SA", "", "Salon", "Qualifié", "Rappeler", "26/12/2026"], ["26/12/2026", "Hôtel <b>Test</b>", "", "LinkedIn", "Qualifié", "Appeler", ""], ["26/12/2026", "Autre", "", "", "Nouveau", "", ""]],
  Prospection: [["26/12/2026", "Alpha", "E-mail", "Envoi", ""], ["20/12/2026", "Beta", "LinkedIn", "Réponse", ""]],
  Devis: [["26/12/2026", "Client A", "Cuisine", "12 500,50 €", "Envoyé", "Relancer", "27/12/2026"], ["01/12/2026", "Client B", "Bar", "à voir", "Envoyé", "", ""], ["01/11/2026", "Client C", "Dressing", "900", "Gagné", "", "01/12/2026"]],
  LinkedIn: [["22/12/2026", "Une arche en bois", "1 200", "30", "4", "2"]],
  "Appels d'offres privés": [["26/12/2026", "Promoteur", "Hall d’entrée", "Paris", "30/12/2026", "javascript:alert(1)"]],
};

function fakeFetch(url, options) {
  const address = String(url);
  if (address.includes("oauth2.googleapis.com")) return json({ access_token: "jeton" });
  if (address.includes("sheets.googleapis.com")) {
    const tab = decodeURIComponent(address.split("/values/")[1]).replace(/^'|'!.*$/g, "").replaceAll("''", "'");
    return json({ values: [sheetColumns[tab], ...tabs[tab]] });
  }
  if (address.includes("webmasters")) {
    const { dimensions } = JSON.parse(options.body);
    return json({ rows: dimensions ? [{ keys: ["menuiserie paris"], clicks: 3, impressions: 40 }] : [{ clicks: 12, impressions: 340, position: 8.44 }] });
  }
  if (address.includes("analyticsdata")) return json({ rows: [{ metricValues: [{ value: "21" }, { value: "25" }, { value: "80" }] }] });
  if (address.includes("boamp")) return json({}, 500);
  if (address.endsWith("/sitemap.xml")) return new Response("<loc>https://www.atelierzadar.fr/mentions-legales</loc>");
  if (/studio|api\/media|manifest/.test(address)) return new Response("", { status: 503 });
  return new Response("Informations à compléter");
}

const connected = {
  ZADAR_GOOGLE_CLIENT_EMAIL: "rapport@example.iam.gserviceaccount.com",
  ZADAR_GOOGLE_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }).replaceAll("\n", "\\n"),
  ZADAR_GSC_SITE: "https://www.atelierzadar.fr/",
  ZADAR_GA4_PROPERTY: "123",
  ZADAR_SHEET_ID: "classeur",
};
const build = (env, kind) => buildReport({ kind, now, env, fetcher: async (...call) => fakeFetch(...call) });

test("periods follow Paris time, including summer time and month ends", () => {
  assert.equal(parisHour(new Date("2026-07-01T06:10:00Z")), 8);
  assert.equal(parisHour(new Date("2026-12-27T07:10:00Z")), 8);
  assert.equal(reportPeriod("quotidien", new Date("2026-12-31T23:30:00Z")).start, "2026-12-31");
  const january = reportPeriod("mensuel", new Date("2027-01-03T07:00:00Z"));
  assert.deepEqual([january.start, january.end, january.previous.start, january.previous.end], ["2026-12-01", "2026-12-31", "2026-11-01", "2026-11-30"]);
  assert.equal(parseDay("7/1/2027"), "2027-01-07");
  assert.equal(parseDay("31/02/2027"), null);
});

test("unreadable amounts stay unknown", () => {
  assert.deepEqual(["12 500,50 €", "1.250,00", "12.500", "900", "0", "", "à voir"].map(amount), [12500.5, 1250, 12500, 900, 0, null, null]);
  assert.throws(() => sheetRows("Devis", [["Date"]]), /Client/);
});

test("without credentials, business figures are unavailable and never zero", async () => {
  const report = await build({});
  for (const name of ["search", "traffic", "linkedIn", "leads", "outreach", "quotes"]) assert.equal(report.data[name].status, "absent");
  assert.equal(report.data.publicTenders.status, "erreur");
  const html = renderHtml(report);
  assert.match(html, /Devis : Non disponible/);
  assert.match(html, /BOAMP : Indisponible aujourd’hui/);
  assert.doesNotMatch(html, /nouvelle\(s\) demande\(s\)|undefined|NaN/);
});

test("connected sources feed the report and the day's priorities", async () => {
  const { data, priorities } = await build(connected);
  assert.equal(data.leads.data.qualified.length, 1);
  assert.equal(data.leads.data.added, 2);
  assert.deepEqual(data.quotes.data.stages, [{ name: "Envoyé", count: 2, total: 12500.5, unknown: 1 }]);
  assert.equal(data.linkedIn.data.posts[0].interactions, 36);
  assert.equal(data.traffic.data.aiSessions, 25);
  const text = priorities.list.join("\n");
  assert.match(priorities.list[0], /Client A/);
  assert.match(text, /Répondre à Beta/);
  assert.match(text, /Ancien SA/);
  assert.match(text, /Hall d’entrée/);
  assert.match(text, /mentions légales/);
  assert.doesNotMatch(text, /Client C/);
});

test("spreadsheet content cannot inject markup or unsafe links", async () => {
  const html = renderHtml(await build(connected));
  assert.doesNotMatch(html, /<b>Test|javascript:/);
});

test("irrelevant public notices are left out", () => {
  assert.equal(tenderRelevance("Remplacement de menuiseries extérieures"), "à étudier");
  assert.equal(tenderRelevance("Agencement d’une médiathèque"), "forte");
  assert.equal(tenderRelevance("Concession de mobilier urbain"), null);
  assert.equal(tenderRelevance("Révision des politiques de mobilités"), null);
});

const mail = {
  ZADAR_REPORT_ENABLED: "oui", ZADAR_REPORT_TO: "contact@atelierzadar.fr", ZADAR_SMTP_HOST: "smtp.invalid",
  ZADAR_SMTP_USER: "contact@atelierzadar.fr", ZADAR_SMTP_PASSWORD: "x",
};

test("sending is off by default and limited to atelierzadar.fr", () => {
  assert.throws(() => mailSettings({}), /désactivé/);
  assert.throws(() => mailSettings({ ...mail, ZADAR_REPORT_ENABLED: "true" }), /désactivé/);
  for (const to of ["a@gmail.com", "contact@atelierzadar.fr,a@gmail.com", "a@atelierzadar.fr.example.com", "a@x.com <b@atelierzadar.fr"]) {
    assert.throws(() => mailSettings({ ...mail, ZADAR_REPORT_TO: to }), /seules les adresses/);
  }
  assert.throws(() => mailSettings({ ...mail, ZADAR_REPORT_TO: "" }), /aucun destinataire/);
  assert.equal(mailSettings(mail).transport.requireTLS, true);
});

test("the e-mail is complete, built in memory only", async () => {
  const report = await build(connected);
  const { message, envelope } = await nodemailer.createTransport({ streamTransport: true, buffer: true }).sendMail(mailMessage(report, mailSettings(mail)));
  assert.deepEqual(envelope.to, ["contact@atelierzadar.fr"]);
  assert.match(message.toString(), /multipart\/alternative/);
  assert.match(message.toString(), /Content-ID: <logo-zadar>/i);
  const text = renderText(report);
  assert.match(text, /## Priorités du jour/);
  assert.doesNotMatch(text, /<\/?(td|p|table|span)|&#/);
});

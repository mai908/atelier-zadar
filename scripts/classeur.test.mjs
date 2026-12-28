import assert from "node:assert/strict";
import test from "node:test";
import { checkContact } from "../lib/contact-fields.mjs";
import { isTrial, leadColumns, registerContact, requestColumns } from "../lib/register.mjs";
import { reportPeriod } from "../reporting/periodes.mjs";
import { priorities } from "../reporting/rapport.mjs";
import { sheetColumns, siteRequests } from "../reporting/sources.mjs";
import { checkRegister } from "./essai-classeur.mjs";
import { fakeEnv as env, fakeSheets } from "./faux-classeur.mjs";

const { request } = checkContact({
  fullName: "Alice Martin", phone: "+33 6 11 22 33 44", email: "alice@example.test", location: "Paris 11e",
  workType: "Autre demande", budget: "", description: "=IMPORTXML(1)", privacyConsent: true,
});
const now = new Date("2026-12-27T09:00:00Z");
const leadHeader = [...leadColumns, "Prochaine action", "Échéance"];
const book = () => ({ "Demandes site": [requestColumns], Prospects: [leadHeader] });
const setup = (options) => {
  const tabs = book();
  const { fetcher } = fakeSheets(tabs, options);
  const cell = (tab, line, column) => tabs[tab][line][tabs[tab][0].indexOf(column)];
  return { tabs, fetcher, cell, save: (person, reference, at = now) => registerContact({ ...request, ...person }, reference, true, { env, fetcher, now: at }) };
};

test("a request becomes one line and one lead, each with a follow-up", async () => {
  const { tabs, cell, save } = setup();
  await save({}, "ZD-1");
  await save({}, "ZD-1");
  assert.equal(tabs["Demandes site"].length, 2);
  assert.equal(tabs.Prospects.length, 2);
  assert.equal(cell("Demandes site", 1, "Suivi"), "À traiter");
  assert.equal(cell("Demandes site", 1, "À rappeler le") - cell("Demandes site", 1, "Date"), 1);
  assert.equal(cell("Demandes site", 1, "Fiche prospect"), "Demande ZD-1");
  assert.deepEqual(["Contact", "E-mail", "Source", "Budget", "Statut"].map((column) => cell("Prospects", 1, column)), ["Alice Martin", "alice@example.test", "Site web", "Non précisé", "Nouveau"]);
});

test("repeats are flagged, new projects and later requests are kept", async () => {
  const { tabs, cell, save } = setup();
  await save({}, "ZD-1");
  await save({ phone: "06 11 22 33 44", email: "ALICE@example.test" }, "ZD-2");
  await save({ description: "Autre projet" }, "ZD-3");
  await save({}, "ZD-4", new Date("2027-03-01T09:00:00Z"));
  await save({ phone: "0700000000", email: "bob@example.test" }, "ZD-5");
  assert.deepEqual([1, 2, 3, 4, 5].map((line) => cell("Demandes site", line, "Suivi")), ["À traiter", "Doublon", "À traiter", "À traiter", "À traiter"]);
  assert.equal(cell("Demandes site", 2, "Doublon de"), "ZD-1");
  assert.equal(tabs.Prospects.length, 3);
});

test("only the workshop's own trials are treated as trials", () => {
  const named = (fullName, email = "a@b.fr") => isTrial({ fullName, email });
  assert.deepEqual(["TEST – ne pas traiter", "Essai technique", "test"].map((name) => named(name)), [true, true, true]);
  assert.deepEqual(["Testard Paul", "Alice Test", "Essaïd Karim"].map((name) => named(name)), [false, false, false]);
  assert.equal(named("Alice", "contact@atelierzadar.fr"), true);
});

test("the request is kept when the lead cannot be written", async () => {
  const { tabs, cell, save } = setup({ fail: (path) => path.endsWith("values:batchUpdate") });
  await assert.rejects(save({}, "ZD-1"), { code: "GOOGLE_500" });
  assert.equal(tabs["Demandes site"].length, 2);
  assert.equal(cell("Demandes site", 1, "Fiche prospect"), "À créer");
});

test("a renamed column stops the writing instead of shifting data", async () => {
  const tabs = book();
  tabs["Demandes site"] = [requestColumns.map((column) => (column === "Suivi" ? "État" : column))];
  await assert.rejects(registerContact(request, "ZD-1", true, { env, fetcher: fakeSheets(tabs).fetcher, now }), { code: "COLONNES" });
  assert.equal(tabs["Demandes site"].length, 1);
});

test("the report reads commercial requests only, without personal data", async () => {
  const { fetcher, save } = setup();
  await save({}, "ZD-1");
  await save({}, "ZD-2");
  await save({ fullName: "TEST" }, "ZD-3");
  assert.ok(sheetColumns["Demandes site"].every((column) => requestColumns.includes(column)));
  const period = reportPeriod("quotidien", new Date("2026-12-28T07:00:00Z"));
  const source = await siteRequests({ env, fetcher, period, google: async () => "jeton" });
  assert.deepEqual(source.data.received.map((row) => row["Référence"]), ["ZD-1"]);
  assert.deepEqual(source.data.waiting.map((row) => row["Référence"]), ["ZD-1"]);
  assert.doesNotMatch(JSON.stringify(source), /Alice|example\.test|11 22 33/);
  const others = new Proxy({ siteRequests: source }, { get: (data, name) => data[name] ?? { status: "indisponible" } });
  assert.match(JSON.stringify(priorities(others, period)), /ZD-1.*à rappeler le 28\/12\/2026/);
});

test("the live check passes on a sound workbook and leaves no trace", async () => {
  const tabs = book();
  const lines = [];
  assert.equal(await checkRegister(env, { fetcher: fakeSheets(tabs).fetcher, now, log: (line) => lines.push(line) }), true, lines.join("\n"));
  assert.ok(!JSON.stringify(tabs).includes("fictif"));
  const open = async (url, options) => (String(url).includes("docs.google.com") ? new Response("public") : fakeSheets(tabs).fetcher(url, options));
  assert.equal(await checkRegister(env, { fetcher: open, now, log: () => {} }), false);
});

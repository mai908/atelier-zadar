import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import nodemailer from "nodemailer";
import { checkContact } from "../lib/contact-fields.mjs";
import { contactMail, contactReady, contactReference, registerContact, requestColumns, tooManyRequests } from "../lib/contact.mjs";
import { reportPeriod } from "../reporting/periodes.mjs";
import { sheetColumns, siteRequests } from "../reporting/sources.mjs";

const smtp = { ZADAR_SMTP_HOST: "smtp.example.test", ZADAR_SMTP_USER: "contact@atelierzadar.fr", ZADAR_SMTP_PASSWORD: "secret" };
const valid = {
  fullName: "Alice Martin", phone: "+33 6 11 22 33 44", email: "alice@example.test", location: "Paris 11e",
  workType: "Autre demande", budget: "", description: "Une bibliothèque\nd’angle", privacyConsent: true,
};
const now = new Date("2026-12-27T09:00:00Z");
const google = {
  ZADAR_SHEET_ID: "classeur", ZADAR_GOOGLE_CLIENT_EMAIL: "zadar@example.test",
  ZADAR_GOOGLE_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }),
};

test("a complete request passes and every faulty field is named", () => {
  assert.deepEqual(checkContact(valid).errors, {});
  const faulty = { fullName: " ", phone: "abc", email: "alice@", location: "x".repeat(121), workType: "Piratage", budget: "1 €", description: "http://a http://b www.c", privacyConsent: "on" };
  assert.deepEqual(Object.keys(checkContact(faulty).errors).sort(), Object.keys(faulty).sort());
  for (const junk of [null, [], "texte", { fullName: { a: 1 } }]) assert.ok(checkContact(junk).errors.fullName);
  for (const email of ["a@b.fr,c@d.fr", "a@b.fr\nBcc: c@d.fr", "<a@b.fr>"]) assert.ok(checkContact({ ...valid, email }).errors.email, email);
});

test("sending needs a company mailbox", () => {
  assert.equal(contactReady({}), false);
  assert.equal(contactReady(smtp), true);
  assert.equal(contactReady({ ...smtp, ZADAR_SMTP_USER: "autre@example.test" }), false);
});

test("a request reaches the workshop only, whatever the visitor types", async () => {
  const { request } = checkContact({ ...valid, fullName: "Alice\r\nBcc: tiers@example.test", location: "Paris\r\nCc: tiers@example.test" });
  const mail = contactMail(request, contactReference(now), smtp);
  const { envelope, message } = await nodemailer.createTransport({ streamTransport: true, buffer: true }).sendMail(mail);
  assert.deepEqual(envelope, { from: "contact@atelierzadar.fr", to: ["contact@atelierzadar.fr"] });
  const [headers] = message.toString().split("\r\n\r\n");
  assert.doesNotMatch(headers, /^(Bcc|Cc):/im);
  assert.match(headers, /^Reply-To: .*alice@example\.test/im);
  assert.match(mail.subject, /^Demande de devis ZD-261227-\w{5} : Autre demande/);
  assert.throws(() => contactMail(request, "ZD", { ...smtp, ZADAR_CONTACT_TO: "autre@example.test" }), /atelierzadar/);
});

test("a stored request can be read back by the daily report", async () => {
  let stored;
  const fetcher = async (url, options) => {
    if (String(url).includes("oauth2")) return Response.json({ access_token: "jeton" });
    assert.match(String(url), /Demandes%20site.*:append\?valueInputOption=RAW/);
    stored = JSON.parse(options.body).values;
    return Response.json({});
  };
  const { request } = checkContact({ ...valid, description: "=IMPORTXML(1)" });
  await registerContact(request, "ZD-1", false, { env: google, fetcher, now });
  assert.equal(stored[0].length, requestColumns.length);
  assert.ok(sheetColumns["Demandes site"].every((column) => requestColumns.includes(column)));

  const { data } = await siteRequests({
    env: google, period: reportPeriod("quotidien", new Date("2026-12-28T07:00:00Z")), google: async () => "jeton",
    fetcher: async () => Response.json({ values: [requestColumns, ...stored] }),
  });
  assert.equal(data.received.length, 1);
  assert.equal(data.waiting[0]["Référence"], "ZD-1");
  assert.match(data.waiting[0].Envoi, /^Échec/);
  assert.doesNotMatch(JSON.stringify(data), /Alice|example\.test/);
});

test("repeated requests are slowed down, then allowed again", () => {
  const minute = 60_000;
  assert.deepEqual([1, 2, 3].map((n) => tooManyRequests("a", n, { perVisitor: 2 })), [false, false, true]);
  assert.equal(tooManyRequests("b", 4), false);
  assert.equal(tooManyRequests("c", 5, { total: 3 }), true);
  assert.equal(tooManyRequests("a", 11 * minute, { perVisitor: 2 }), false);
});

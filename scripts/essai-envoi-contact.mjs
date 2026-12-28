// Essai réel : envoie UNE demande fictive à l'atelier, puis vérifie son arrivée dans la boîte.
// npm run essai:contact (mot de passe lu dans .env.local, jamais affiché)
import tls from "node:tls";
import { contactReady, contactReference, deliverContact } from "../lib/contact.mjs";
import { checkContact } from "../lib/contact-fields.mjs";
import { registerContact, registerReady } from "../lib/register.mjs";

const env = process.env;
if (!contactReady(env)) {
  console.error("Mot de passe absent : compléter ZADAR_SMTP_PASSWORD dans .env.local.");
  process.exit(1);
}
const { request } = checkContact({
  fullName: "Essai du formulaire", phone: "06 11 89 67 62", email: env.ZADAR_SMTP_USER, location: "Aulnay-sous-Bois",
  workType: "Autre demande", budget: "", privacyConsent: true,
  description: "Message d’essai du formulaire du site. Aucune réponse n’est attendue.",
});
const reference = contactReference();
try {
  await deliverContact(request, reference, env);
} catch (error) {
  console.error(error.code === "EAUTH" ? "Connexion refusée : adresse ou mot de passe incorrect." : `Envoi impossible (${error.code ?? "inconnu"}).`);
  process.exit(1);
}
console.log(`Accepté par le serveur : ${reference}`);

/** Cherche la référence dans un dossier, en lecture seule. */
function find(folder) {
  const quote = (value) => `"${value.replace(/[\\"]/g, "\\$&")}"`;
  const steps = [`LOGIN ${quote(env.ZADAR_SMTP_USER)} ${quote(env.ZADAR_SMTP_PASSWORD)}`, `EXAMINE ${quote(folder)}`, `SEARCH SUBJECT ${quote(reference)}`, "LOGOUT"];
  return new Promise((resolve) => {
    let buffer = "";
    let step = -1;
    const socket = tls.connect({ host: env.ZADAR_SMTP_HOST, port: 993, servername: env.ZADAR_SMTP_HOST });
    const done = (result) => { socket.destroy(); resolve(result); };
    const next = () => { buffer = ""; step += 1; socket.write(`a${step} ${steps[step]}\r\n`); };
    socket.setTimeout(12_000, () => done(null));
    socket.on("error", () => done(null));
    socket.on("data", (chunk) => {
      buffer += chunk;
      if (step < 0) return /^\* OK/m.test(buffer) ? next() : undefined;
      const answer = buffer.match(new RegExp(`^a${step} (OK|NO|BAD)`, "m"));
      if (!answer) return;
      if (answer[1] !== "OK") return done(step === 0 ? null : false);
      if (step === 2) return done(/^\* SEARCH \d/m.test(buffer));
      next();
    });
  });
}

let folder = null;
let readable = true;
for (let attempt = 0; attempt < 8 && !folder && readable; attempt += 1) {
  await new Promise((resolve) => setTimeout(resolve, 4000));
  for (const name of ["INBOX", "Junk E-mail", "Junk", "Spam"]) {
    const found = await find(name);
    if (found === null) readable = false;
    if (found) folder = name;
    if (found || found === null) break;
  }
}
console.log(folder ? `Arrivé dans la boîte, dossier : ${folder}` : readable ? "Pas encore visible dans la boîte." : "Boîte non lisible par IMAP : vérifier l’arrivée à la main.");
if (registerReady(env)) {
  await registerContact(request, reference, true, { env });
  console.log("Demande inscrite dans le classeur.");
} else console.log("Classeur non connecté : demande non inscrite.");
process.exit(folder ? 0 : 2);

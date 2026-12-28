import { randomInt } from "node:crypto";
import nodemailer from "nodemailer";
import { companyAddress, smtpReady, smtpTransport } from "./smtp.mjs";

export const contactReady = (env = process.env) => smtpReady(env);

const parisDay = (now) => now.toLocaleDateString("sv", { timeZone: "Europe/Paris" });

/** Référence lisible au téléphone, sans caractères ambigus. */
export function contactReference(now = new Date()) {
  const alphabet = "ACDEFGHJKLMNPQRTUVWXY34679";
  const code = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join("");
  return `ZD-${parisDay(now).slice(2).replaceAll("-", "")}-${code}`;
}

// --- E-mail --------------------------------------------------------------------

/** De la boîte de l'atelier vers l'atelier : le visiteur n'est qu'en adresse de réponse. */
export function contactMail(request, reference, env = process.env) {
  const to = env.ZADAR_CONTACT_TO || "contact@atelierzadar.fr";
  if (!companyAddress.test(to)) throw new Error("ZADAR_CONTACT_TO doit être une adresse @atelierzadar.fr");
  return {
    from: { name: "Site Atelier ZADAR", address: env.ZADAR_SMTP_USER },
    to,
    replyTo: { name: request.fullName, address: request.email },
    subject: `Demande de devis ${reference} : ${request.workType}, ${request.location}`,
    text: [
      `Référence : ${reference}`,
      `Nom : ${request.fullName}`,
      `Téléphone : ${request.phone}`,
      `E-mail : ${request.email}`,
      `Localisation : ${request.location}`,
      `Travaux : ${request.workType}`,
      `Budget indicatif : ${request.budget || "à discuter"}`,
      "",
      request.description,
      "",
      "Demande envoyée depuis le formulaire du site, avec l’accord du visiteur pour le traitement de ses informations. Répondre à ce message lui écrit directement.",
    ].join("\n"),
  };
}

/** Réussit seulement si le serveur de messagerie a accepté le message pour l'atelier. */
export async function deliverContact(request, reference, env = process.env) {
  const mail = contactMail(request, reference, env);
  const { accepted } = await nodemailer.createTransport(smtpTransport(env)).sendMail(mail);
  if (!accepted.includes(mail.to)) throw Object.assign(new Error("destinataire refusé"), { code: "EREJECTED" });
}

// --- Protection contre les abus -----------------------------------------------------

const windowMs = 10 * 60_000;
const attempts = new Map();

/** Freine les envois répétés. Compteur propre à chaque instance du serveur, sans enregistrement d'adresse IP. */
export function tooManyRequests(ip, now = Date.now(), { perVisitor = 5, total = 40 } = {}) {
  for (const [key, times] of attempts) {
    const recent = times.filter((time) => now - time < windowMs);
    if (recent.length) attempts.set(key, recent);
    else attempts.delete(key);
  }
  const mine = attempts.get(ip) ?? [];
  const all = [...attempts.values()].reduce((sum, times) => sum + times.length, 0);
  if (mine.length >= perVisitor || all >= total) return true;
  attempts.set(ip, [...mine, now]);
  return false;
}

import nodemailer from "nodemailer";
import { logoBase64 } from "./logo.mjs";
import { renderHtml, renderText, reportTitle } from "./rendu.mjs";

const address = /^[a-z0-9._+-]+@atelierzadar\.fr$/i;

/** Configuration d'envoi, ou une erreur explicite. Seules les adresses @atelierzadar.fr sont acceptées. */
export function mailSettings(env = process.env) {
  if (env.ZADAR_REPORT_ENABLED !== "oui") throw new Error("envoi désactivé (ZADAR_REPORT_ENABLED)");
  const recipients = (env.ZADAR_REPORT_TO ?? "").split(",").map((value) => value.trim()).filter(Boolean);
  if (!recipients.length) throw new Error("aucun destinataire (ZADAR_REPORT_TO)");
  if (![...recipients, env.ZADAR_SMTP_USER ?? ""].every((value) => address.test(value))) {
    throw new Error("seules les adresses @atelierzadar.fr sont autorisées");
  }
  if (!env.ZADAR_SMTP_HOST || !env.ZADAR_SMTP_PASSWORD) throw new Error("serveur d’envoi non configuré");
  const port = Number(env.ZADAR_SMTP_PORT ?? 465);
  return {
    recipients,
    from: env.ZADAR_SMTP_USER,
    transport: {
      host: env.ZADAR_SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: true,
      auth: { user: env.ZADAR_SMTP_USER, pass: env.ZADAR_SMTP_PASSWORD },
      connectionTimeout: 15_000,
      socketTimeout: 20_000,
    },
  };
}

export const mailMessage = (report, { from, recipients }) => ({
  from: { name: "Atelier ZADAR", address: from },
  to: recipients,
  subject: `Atelier ZADAR : ${reportTitle(report)}`,
  html: renderHtml(report, "cid:logo-zadar"),
  text: renderText(report),
  attachments: [
    { filename: "logo-zadar.png", content: Buffer.from(logoBase64, "base64"), contentType: "image/png", cid: "logo-zadar", contentDisposition: "inline" },
  ],
});

export async function sendReport(report, env = process.env) {
  const settings = mailSettings(env);
  const result = await nodemailer.createTransport(settings.transport).sendMail(mailMessage(report, settings));
  return { accepted: result.accepted.length, rejected: result.rejected.length };
}

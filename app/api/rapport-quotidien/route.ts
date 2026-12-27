import { createHash, timingSafeEqual } from "node:crypto";
import { mailSettings, sendReport } from "@/reporting/envoi.mjs";
import { parisHour } from "@/reporting/periodes.mjs";
import { buildReport } from "@/reporting/rapport.mjs";

export const maxDuration = 120;

const digest = (value: string) => createHash("sha256").update(value).digest();
const reply = (body: object, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// Appelée par la tâche planifiée Vercel, qui joint CRON_SECRET. La réponse ne contient aucune donnée du rapport.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET ?? "";
  if (secret.length < 16) return reply({ message: "Rapport non configuré." }, 503);
  const received = request.headers.get("authorization") ?? "";
  if (!timingSafeEqual(digest(received), digest(`Bearer ${secret}`))) return reply({ message: "Accès refusé." }, 401);

  // Vercel planifie en UTC : deux déclenchements (6 h et 7 h UTC), un seul tombe à 8 h à Paris.
  if (parisHour(new Date()) !== 8) return reply({ message: "Hors créneau de 8 h, rien n’est envoyé." });

  try {
    mailSettings();
  } catch (error) {
    return reply({ message: `Rapport non envoyé : ${(error as Error).message}.` }, 503);
  }
  try {
    return reply({ message: "Rapport envoyé.", ...(await sendReport(await buildReport())) });
  } catch (error) {
    console.error("ZADAR daily report failed", (error as { code?: string }).code ?? "unknown");
    return reply({ message: "Le rapport n’a pas pu être envoyé." }, 502);
  }
}

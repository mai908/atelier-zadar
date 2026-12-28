import {
  contactReady,
  contactReference,
  deliverContact,
  tooManyRequests,
} from "@/lib/contact.mjs";
import { checkContact } from "@/lib/contact-fields.mjs";
import { registerContact, registerReady } from "@/lib/register.mjs";

export const maxDuration = 60;

/** Le visiteur n'attend jamais le classeur plus de dix secondes. */
const atMost = <T,>(work: Promise<T>, ms = 10_000) =>
  Promise.race([
    work,
    new Promise<never>((_, reject) => setTimeout(() => reject(Object.assign(new Error(), { code: "ETIMEDOUT" })), ms)),
  ]);

const reply = (status: number, message: string, extra: object = {}) =>
  Response.json({ message, ...extra }, { status, headers: { "Cache-Control": "no-store" } });

const byPhone = "Appelez-nous au 06 11 89 67 62 ou écrivez à contact@atelierzadar.fr.";
const code = (error: unknown) => (error as { code?: string }).code ?? "unknown";

function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  try {
    return origin !== null && new URL(origin).host === request.headers.get("host");
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  if (!sameSite(request) || !request.headers.get("content-type")?.startsWith("application/json")) {
    return reply(403, "Cette demande n’a pas été acceptée.");
  }
  const body = await request.text();
  if (body.length > 12_000) return reply(413, "Votre demande est trop longue. Merci de la raccourcir.");

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(body);
  } catch {
    return reply(400, "Le contenu du formulaire est illisible. Merci de recharger la page.");
  }

  // Champ invisible rempli : c'est un robot.
  if (payload?.website) return reply(400, "Cette demande n’a pas été acceptée.");
  const { request: contact, errors } = checkContact(payload);
  if (Object.keys(errors).length) {
    return reply(422, "Merci de vérifier les champs signalés.", { errors });
  }
  // Personne ne remplit six champs en moins de trois secondes.
  if (!(Number(payload.elapsed) >= 3000)) {
    return reply(429, "Merci de patienter quelques secondes, puis d’envoyer à nouveau votre demande.");
  }
  if (tooManyRequests(request.headers.get("x-real-ip") ?? "local")) {
    return reply(429, `Plusieurs demandes viennent d’être envoyées. Réessayez dans dix minutes. ${byPhone}`);
  }
  if (!contactReady()) {
    console.error("ZADAR contact mail is not configured");
    return reply(503, `Votre demande n’a pas pu être envoyée : le service est indisponible. ${byPhone}`);
  }

  const reference = contactReference();
  let delivered = true;
  try {
    await deliverContact(contact, reference);
  } catch (error) {
    delivered = false;
    // Le code suffit au diagnostic : le message d'erreur peut contenir des données personnelles.
    console.error("ZADAR contact mail failed", reference, code(error));
  }
  if (registerReady()) {
    try {
      await atMost(registerContact(contact, reference, delivered));
    } catch (error) {
      // L'e-mail contient toute la demande : le visiteur n'a pas à la renvoyer.
      console.error("ZADAR contact register failed", reference, code(error));
    }
  }

  return delivered
    ? reply(200, "Votre demande a bien été transmise.", { reference })
    : reply(502, `Votre demande n’a pas pu être envoyée. Merci de réessayer dans quelques minutes. ${byPhone}`);
}

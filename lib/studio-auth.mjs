import { createHash, timingSafeEqual } from "node:crypto";

// Accès au studio interne : identifiant « zadar » et mot de passe défini uniquement
// côté serveur dans ZADAR_STUDIO_PASSWORD. Sans mot de passe valable, tout est fermé,
// sauf avec « next dev » sur le poste de travail.
export const studioUser = "zadar";
export const minimumPasswordLength = 16;

const responseHeaders = {
  "Cache-Control": "no-store",
  "Content-Type": "text/plain; charset=utf-8",
  "X-Robots-Tag": "noindex, nofollow",
};

function sameText(left, right) {
  const digest = (value) => createHash("sha256").update(value, "utf8").digest();
  return timingSafeEqual(digest(left), digest(right));
}

/** @returns {"ok" | "unconfigured" | "denied" | "cross-site"} */
export function studioAccess(headers, method = "GET", env = process.env) {
  // Le navigateur joint les identifiants tout seul : on refuse les écritures venues d'un autre site.
  const site = headers.get("sec-fetch-site");
  if (!["GET", "HEAD"].includes(method) && site && site !== "same-origin" && site !== "none") {
    return "cross-site";
  }

  const password = env.ZADAR_STUDIO_PASSWORD ?? "";
  if (!password && env.NODE_ENV === "development") return "ok";
  if (password.length < minimumPasswordLength) return "unconfigured";

  const [scheme, encoded = ""] = (headers.get("authorization") ?? "").split(" ");
  if (scheme.toLowerCase() !== "basic") return "denied";
  const credentials = Buffer.from(encoded, "base64").toString("utf8");
  return sameText(credentials, `${studioUser}:${password}`) ? "ok" : "denied";
}

/** Réponse de refus, ou `null` si l'accès est autorisé. */
export function denyStudioAccess(request) {
  const access = studioAccess(request.headers, request.method);
  if (access === "ok") return null;
  if (access === "cross-site") {
    return new Response("Demande refusée.", { status: 403, headers: responseHeaders });
  }
  if (access === "unconfigured") {
    return new Response("Le studio n’est pas accessible en ligne.", {
      status: 503,
      headers: responseHeaders,
    });
  }
  return new Response("Accès réservé à l’équipe Atelier ZADAR.", {
    status: 401,
    headers: {
      ...responseHeaders,
      "WWW-Authenticate": 'Basic realm="ZADAR Studio", charset="UTF-8"',
    },
  });
}

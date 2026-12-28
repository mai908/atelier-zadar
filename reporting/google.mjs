import { createSign } from "node:crypto";

// Un seul compte de service Google. Le rapport ne demande que la lecture ; le formulaire demande l'écriture du classeur.
const scopes = [
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
  "https://www.googleapis.com/auth/spreadsheets.readonly",
].join(" ");

const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

export async function googleToken(env, fetcher, now, scope = scopes) {
  const issued = Math.floor(now.getTime() / 1000);
  const unsigned = `${encode({ alg: "RS256", typ: "JWT" })}.${encode({
    iss: env.ZADAR_GOOGLE_CLIENT_EMAIL,
    scope,
    aud: "https://oauth2.googleapis.com/token",
    iat: issued,
    exp: issued + 600,
  })}`;
  const key = env.ZADAR_GOOGLE_PRIVATE_KEY.replaceAll("\\n", "\n");
  const signature = createSign("RSA-SHA256").update(unsigned).sign(key, "base64url");
  const response = await fetcher("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw Object.assign(new Error(`connexion Google refusée (${response.status})`), { code: `GOOGLE_CONNEXION_${response.status}` });
  return (await response.json()).access_token;
}

export async function googleJson(url, token, fetcher, body) {
  const response = await fetcher(url, {
    method: body ? "POST" : "GET",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: AbortSignal.timeout(20_000),
  });
  if (!response.ok) throw Object.assign(new Error(`Google a répondu ${response.status}`), { code: `GOOGLE_${response.status}` });
  return response.json();
}

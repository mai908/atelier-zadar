// Google Sheets simulé en mémoire, pour les tests : lecture, ajout et écriture par cellule.
import { generateKeyPairSync } from "node:crypto";

export const fakeEnv = {
  ZADAR_SHEET_ID: "classeur", ZADAR_GOOGLE_CLIENT_EMAIL: "zadar@example.test",
  ZADAR_GOOGLE_PRIVATE_KEY: generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" }),
};
const dates = /^(Date|À rappeler le|Synchro le|Échéance)$/;
const shown = (header, value) =>
  typeof value === "number" && dates.test(header)
    ? new Date((value - 25_569) * 86_400_000).toLocaleDateString("fr-FR", { timeZone: "UTC" })
    : String(value ?? "");
const column = (letters) => [...letters].reduce((sum, c) => sum * 26 + c.charCodeAt(0) - 64, 0) - 1;

/** `tabs` : { onglet: [titres, ...lignes] }, modifié sur place. */
export function fakeSheets(tabs, { fail = () => false } = {}) {
  const parse = (range) => range.match(/^'(.+)'!([A-Z]+)(\d*)/).slice(1);
  const values = (range) => {
    const [header, ...lines] = tabs[parse(range)[0]];
    return { range, values: [header, ...lines.map((line) => Array.from(header, (title, i) => shown(title, line[i])))] };
  };
  const calls = [];
  const fetcher = async (input, options = {}) => {
    const url = new URL(input);
    calls.push(`${options.method ?? "GET"} ${url.pathname.split("/").pop()}`);
    if (url.host === "oauth2.googleapis.com") return Response.json({ access_token: "jeton" });
    if (url.host === "docs.google.com") return new Response("", { status: 401 });
    const body = options.body ? JSON.parse(options.body) : undefined;
    const path = decodeURIComponent(url.pathname);
    if (fail(path, body)) return new Response("", { status: 500 });
    if (path.endsWith("values:batchGet")) return Response.json({ valueRanges: url.searchParams.getAll("ranges").map(values) });
    if (path.endsWith(":append")) {
      if (url.searchParams.get("valueInputOption") !== "RAW") throw new Error("RAW attendu");
      const tab = tabs[parse(path.split("/values/")[1])[0]];
      const free = tab.findIndex((line) => !line.some((cell) => cell !== "" && cell != null));
      tab.splice(free < 0 ? tab.length : free, free < 0 ? 0 : 1, body.values[0]);
    } else if (path.endsWith("values:batchUpdate")) {
      if (body.valueInputOption !== "RAW") throw new Error("RAW attendu");
      for (const { range, values: [[value]] } of body.data) {
        const [tab, letters, line] = parse(range);
        (tabs[tab][line - 1] ??= [])[column(letters)] = value;
      }
    } else if (path.endsWith("values:batchClear")) {
      for (const range of body.ranges) {
        const [tab, from, line] = parse(range);
        const to = column(range.match(/:([A-Z]+)/)?.[1] ?? from);
        for (let i = column(from); i <= to; i += 1) tabs[tab][line - 1][i] = "";
      }
    } else return Response.json(values(path.split("/values/")[1]));
    return Response.json({});
  };
  return { fetcher, calls };
}

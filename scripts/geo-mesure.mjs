// État GEO mesuré : npm run geo:mesure [-- http://localhost:3000]
import { readFile } from "node:fs/promises";
import { siteUrl } from "../lib/business.mjs";

const base = (process.argv[2] ?? siteUrl).replace(/\/$/, "");
const robots = ["OAI-SearchBot", "GPTBot", "PerplexityBot", "Googlebot", "bingbot", "ClaudeBot"];
const load = async (path, agent = "Mozilla/5.0") => {
  const response = await fetch(base + path, { headers: { "User-Agent": agent }, signal: AbortSignal.timeout(20_000) });
  return { status: response.status, text: await response.text() };
};

const map = (await load("/sitemap.xml")).text;
const paths = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname);
const counts = {};
const problems = [];
await Promise.all(paths.map(async (path) => {
  const { status, text } = await load(path);
  if (status !== 200) problems.push(`${path} répond ${status}`);
  if (/name="robots" content="[^"]*noindex/.test(text)) problems.push(`${path} n’est pas indexable`);
  const canonical = text.match(/rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical || new URL(canonical).pathname !== path) problems.push(`${path} : adresse canonique ${canonical ?? "absente"}`);
  for (const [, block] of text.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    for (const node of JSON.parse(block)["@graph"] ?? []) counts[node["@type"]] = (counts[node["@type"]] ?? 0) + 1;
  }
}));
console.log(`Pages au plan du site : ${paths.length}`);
console.log(`Problèmes : ${problems.length ? problems.join(" ; ") : "aucun"}`);
console.log(`Données structurées : ${Object.entries(counts).sort().map(([type, count]) => `${type} ${count}`).join(", ")}`);
const access = await Promise.all(robots.map(async (agent) => `${agent} ${(await load("/", agent)).status}`));
console.log(`Accès des robots : ${access.join(", ")}`);

const { releves } = JSON.parse(await readFile(new URL("../geo/requetes.json", import.meta.url), "utf8"));
for (const { date, moteur, presentes, testees } of releves) {
  console.log(`Visibilité ${date}, ${moteur} : ${presentes.length} requête(s) sur ${testees.length}`);
}
process.exitCode = problems.length ? 1 : 0;

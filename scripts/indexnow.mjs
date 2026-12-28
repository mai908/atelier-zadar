// Signale les pages du site à Bing (index utilisé par Copilot) par le protocole gratuit IndexNow.
// À lancer après une mise en ligne : npm run indexnow
import { siteUrl } from "../lib/business.mjs";

// Clé publique par principe : elle doit être lisible à /<clé>.txt.
const key = "118791dd1873a3bc88a7eb577bf43dfd";
const sitemap = await (await fetch(`${siteUrl}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
const proof = await fetch(`${siteUrl}/${key}.txt`);
if (!urlList.length || !proof.ok || (await proof.text()).trim() !== key) {
  console.error("Plan du site ou clé IndexNow introuvable en ligne : rien n’a été envoyé.");
  process.exit(1);
}
const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(siteUrl).host, key, keyLocation: `${siteUrl}/${key}.txt`, urlList }),
});
console.log(`${urlList.length} pages signalées, réponse ${response.status}`);
process.exitCode = response.ok ? 0 : 1;

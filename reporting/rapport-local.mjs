// Aperçu local, sans aucun envoi : npm run rapport            -> rapports/quotidien-AAAA-MM-JJ.html
//                                  npm run rapport -- mensuel -> HTML et PDF du dernier mois complet
import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { buildReport } from "./rapport.mjs";
import { renderHtml } from "./rendu.mjs";

const kind = process.argv[2] ?? "quotidien";
if (!["quotidien", "mensuel"].includes(kind)) throw new Error("Choisir « quotidien » ou « mensuel ».");

const report = await buildReport({ kind });
await mkdir("rapports", { recursive: true });
const name = path.resolve("rapports", `${kind}-${kind === "mensuel" ? report.period.start.slice(0, 7) : report.period.today}`);
await writeFile(`${name}.html`, renderHtml(report));
console.log(`${name}.html`);

if (kind === "mensuel") {
  const chrome = process.env.ZADAR_CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
  if (!existsSync(chrome)) throw new Error("Chrome est introuvable : indiquer son chemin dans ZADAR_CHROME.");
  const profile = await mkdtemp(path.join(os.tmpdir(), "zadar-pdf-"));
  try {
    await promisify(execFile)(chrome, [
      "--headless", "--no-pdf-header-footer", `--user-data-dir=${profile}`,
      `--print-to-pdf=${name}.pdf`, pathToFileURL(`${name}.html`).href,
    ], { timeout: 60_000 });
  } finally {
    await rm(profile, { recursive: true, force: true });
  }
  console.log(`${name}.pdf`);
}
for (const [source, { status, reason }] of Object.entries(report.data)) console.log(`${status.padEnd(7)} ${source}${reason ? ` : ${reason}` : ""}`);

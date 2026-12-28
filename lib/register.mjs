// Registre commercial (classeur Google Sheets privé) : chaque demande du site, et une fiche prospect par client.
import { googleJson, googleToken } from "../reporting/google.mjs";
import { addDays, parisDay, parseDay } from "../reporting/periodes.mjs";
import { companyAddress } from "./smtp.mjs";

export const requestTab = "Demandes site";
export const requestColumns = [
  "Référence", "Date", "Nom", "Téléphone", "E-mail", "Localisation", "Travaux", "Budget", "Description", "Envoi", "Accord le",
  "Suivi", "À rappeler le", "Fiche prospect", "Doublon de",
];
export const leadTab = "Prospects";
export const leadColumns = [
  "Date", "Entreprise", "Contact", "E-mail", "Téléphone", "Ville", "Source", "Type de projet", "Budget", "Statut", "Réf. synchro", "Synchro le",
];

export const registerReady = (env = process.env) =>
  Boolean(env.ZADAR_SHEET_ID && env.ZADAR_GOOGLE_CLIENT_EMAIL && env.ZADAR_GOOGLE_PRIVATE_KEY);

/** Essai de l'atelier : envoyé depuis une adresse de l'atelier, ou nom commençant par TEST ou ESSAI. */
export const isTrial = (request) =>
  companyAddress.test(request.email) || /^(test|essai)(?![\p{L}\p{N}])/iu.test(request.fullName);

const sameText = (value) => String(value ?? "").normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase();
/** Neuf derniers chiffres : +33 6 11… et 06 11… désignent le même numéro. */
const samePhone = (value) => String(value ?? "").replace(/\D/g, "").slice(-9);
const sameClient = (row, request) =>
  sameText(row["E-mail"]) === sameText(request.email) || samePhone(row["Téléphone"]) === samePhone(request.phone);

/** Numéro de jour des tableurs : une vraie date, que les formules savent lire. */
const serial = (day) => Date.parse(`${day}T00:00:00Z`) / 86_400_000 + 25_569;
const letter = (index) => (index >= 26 ? String.fromCharCode(64 + Math.floor(index / 26)) : "") + String.fromCharCode(65 + (index % 26));

function table(tab, columns, values = []) {
  const [header = [], ...lines] = values;
  const positions = Object.fromEntries(columns.map((column) => [column, header.indexOf(column)]));
  const missing = columns.filter((column) => positions[column] < 0);
  if (missing.length) throw Object.assign(new Error(`onglet « ${tab} » : colonnes absentes (${missing.join(", ")})`), { code: "COLONNES" });
  const rows = lines.map((line, index) => ({
    line: index + 2,
    ...Object.fromEntries(columns.map((column) => [column, line[positions[column]] ?? ""])),
  }));
  return { positions, rows };
}

export function sheetClient(env, fetcher, token) {
  const base = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(env.ZADAR_SHEET_ID)}`;
  return {
    async read() {
      const ranges = [requestTab, leadTab].map((tab) => `ranges=${encodeURIComponent(`'${tab}'!A:Z`)}`).join("&");
      const { valueRanges } = await googleJson(`${base}/values:batchGet?${ranges}`, token, fetcher);
      return {
        requests: table(requestTab, requestColumns, valueRanges[0].values),
        leads: table(leadTab, leadColumns, valueRanges[1].values),
      };
    },
    // `RAW` : un texte de visiteur n'est jamais interprété comme une formule.
    append: (tab, width, line) =>
      googleJson(
        `${base}/values/${encodeURIComponent(`'${tab}'!A1:${letter(width - 1)}1`)}:append?valueInputOption=RAW&insertDataOption=OVERWRITE`,
        token, fetcher, { values: [line] },
      ),
    write: (tab, line, positions, record) =>
      googleJson(`${base}/values:batchUpdate`, token, fetcher, {
        valueInputOption: "RAW",
        data: Object.entries(record).map(([column, value]) => ({
          range: `'${tab}'!${letter(positions[column])}${line}`,
          values: [[value]],
        })),
      }),
  };
}

/** Écrit la fiche dans la première ligne libre : les formules de l'onglet y sont déjà prêtes. */
async function addLead(client, leads, request, reference, today) {
  const free = leads.rows.find((row) => !row.Entreprise)?.line ?? leads.rows.length + 2;
  // La référence tient lieu de nom : le rapport quotidien, qui affiche cette colonne, reste sans donnée personnelle.
  const name = `Demande ${reference}`;
  await client.write(leadTab, free, leads.positions, {
    Date: serial(today), Entreprise: name, Contact: request.fullName, "E-mail": request.email, "Téléphone": request.phone,
    Ville: request.location, Source: "Site web", "Type de projet": request.workType, Budget: request.budget || "Non précisé",
    Statut: "Nouveau", "Réf. synchro": reference, "Synchro le": serial(today),
  });
  return name;
}

/**
 * Inscrit une demande, une seule fois par référence. Une demande identique du même client sous 30 jours est marquée
 * « Doublon » ; un client déjà connu garde sa fiche. Un essai est marqué « Essai » et ne crée pas de prospect.
 */
export async function registerContact(request, reference, delivered, { env = process.env, fetcher = fetch, now = new Date() } = {}) {
  const token = await googleToken(env, fetcher, now, "https://www.googleapis.com/auth/spreadsheets");
  const client = sheetClient(env, fetcher, token);
  const { requests, leads } = await client.read();
  const known = requests.rows.find((row) => row["Référence"] === reference);
  if (known) return { status: known.Suivi, lead: known["Fiche prospect"] };

  const today = parisDay(now);
  const trial = isTrial(request);
  const original = trial ? undefined : requests.rows.find(
    (row) =>
      row["Référence"] && !["Essai", "Doublon"].includes(row.Suivi) && sameClient(row, request) &&
      row.Travaux === request.workType && sameText(row.Description) === sameText(request.description) &&
      (parseDay(row.Date) ?? "") >= addDays(today, -30),
  );

  let lead = "";
  let leadError;
  if (!trial) {
    lead = leads.rows.find((row) => row.Entreprise && sameClient(row, request))?.Entreprise ?? "";
    if (!lead) {
      try {
        lead = await addLead(client, leads, request, reference, today);
      } catch (error) {
        // La demande est inscrite quand même, avec une fiche à créer à la main.
        leadError = error;
        lead = "À créer";
      }
    }
  }
  const status = trial ? "Essai" : original ? "Doublon" : "À traiter";
  await client.append(requestTab, requestColumns.length, [
    reference, serial(today), request.fullName, request.phone, request.email, request.location, request.workType,
    request.budget || "À discuter", request.description, delivered ? "Reçu par e-mail" : "Échec de l’e-mail", now.toISOString(),
    status, status === "À traiter" ? serial(addDays(today, 1)) : "", lead, original?.["Référence"] ?? "",
  ]);
  if (leadError) throw leadError;
  return { status, lead };
}

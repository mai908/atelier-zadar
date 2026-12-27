import { logoBase64 } from "./logo.mjs";
import { formatDay } from "./periodes.mjs";

const ink = "#292624", brown = "#594034", copper = "#b87333", canvas = "#f5f2ed", line = "#e3dace";
const serif = "'Cormorant Garamond',Georgia,'Times New Roman',serif";
const sans = "Manrope,Arial,Helvetica,sans-serif";

export const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
const e = escapeHtml;
const number = (value, digits = 0) =>
  value === null || value === undefined ? "n. c." : new Intl.NumberFormat("fr-FR", { maximumFractionDigits: digits }).format(value);
const euros = (value) => `${number(value)} € HT`;
const range = ({ start, end }) => `du ${formatDay(start)} au ${formatDay(end)}`;
const link = (url, text) =>
  /^https?:\/\//i.test(url ?? "") ? `<a href="${e(url)}" style="color:${ink}">${e(text)}</a>` : e(text);

const paragraph = (html, color = ink) => `<p style="margin:0 0 10px;font:15px/1.55 ${sans};color:${color}">${html}</p>`;
const small = (html) => `<p style="margin:0 0 10px;font:13px/1.5 ${sans};color:${brown}">${html}</p>`;
const list = (items) =>
  `<ul style="margin:0 0 12px;padding:0 0 0 18px">${items
    .map((item) => `<li style="margin:0 0 8px;font:15px/1.5 ${sans};color:${ink}">${item}</li>`)
    .join("")}</ul>`;
const figures = (items) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr>${items
    .map(
      ([label, value, detail]) =>
        `<td valign="top" width="${Math.floor(100 / items.length)}%" style="padding:0 12px 0 0;font-family:${sans};color:${brown};font-size:13px;line-height:1.4"><span style="font:30px/1.15 ${serif};color:${ink}">${e(value)}</span><br>${e(label)}${detail ? `<br>${e(detail)}` : ""}</td>`,
    )
    .join("")}</tr></table>`;

function change(current, previous) {
  if (previous === null || previous === undefined || current === null) return "";
  return `précédent : ${number(previous)}`;
}

/** Bloc d'une source : ses données, ou la raison de leur absence. Jamais de zéro à la place d'un manque. */
function block(source, render, label) {
  if (source.status !== "ok") {
    const state = source.status === "erreur" ? "Indisponible aujourd’hui" : "Non disponible";
    return `<p style="margin:0 0 10px;padding:10px 12px;background:${canvas};border:1px dashed ${brown};font:14px/1.5 ${sans};color:${brown}"><strong>${e(label)} : ${state}.</strong> ${e(source.reason)}</p>`;
  }
  return render(source.data) + (source.note ? small(e(source.note)) : "");
}

const section = (title, content) =>
  `<tr><td class="section" style="padding:26px 32px 14px;border-top:1px solid ${line}"><h2 style="margin:0 0 14px;font:400 25px/1.2 ${serif};color:${ink}">${e(title)}</h2>${content}</td></tr>`;

const limited = (items, max, render) =>
  list(items.slice(0, max).map(render)) + (items.length > max ? small(`Et ${items.length - max} autre(s).`) : "");

function sections({ data, period }) {
  const compare = `Comparaison : ${period.comparison}.`;
  return [
    ["SEO : visibilité dans Google", [
      block(data.search, ({ range: dates, current, previous, queries }) =>
        figures([
          ["Clics", number(current.clicks), change(current.clicks, previous.clicks)],
          ["Impressions", number(current.impressions), change(current.impressions, previous.impressions)],
          ["Position moyenne", number(current.position, 1)],
        ]) +
        small(`Période ${range(dates)}. Google publie ces données avec environ trois jours de retard.`) +
        (queries.length ? list(queries.map((row) => `${e(row.query)} : ${number(row.clicks)} clic(s), ${number(row.impressions)} impression(s)`)) : ""), "Search Console"),
      block(data.speed, (score) =>
        figures([["Performance mobile", `${score.performance}/100`], ["SEO technique", `${score.seo}/100`], ["Accessibilité", `${score.accessibility}/100`]]), "Scores PageSpeed"),
    ]],
    ["GEO : visibilité dans les moteurs d’IA", [
      block(data.geo, (geo) => list([
        `Accès des robots d’IA au site : ${geo.crawlersAllowed ? "autorisé" : "bloqué"}`,
        `Données structurées sur l’accueil : ${geo.structuredData ? "présentes" : "absentes"}`,
        `Fichier llms.txt (facultatif) : ${geo.llmsFile ? "présent" : "absent"}`,
      ]), "Préparation du site"),
      block(data.traffic, ({ aiSessions }) => paragraph(`Visites venues d’un assistant IA : <strong>${number(aiSessions)}</strong>`), "Visites depuis les assistants IA"),
      small("Citations dans les réponses des IA : non disponible, aucune source officielle ne les publie."),
    ]],
    ["Trafic et santé du site", [
      block(data.traffic, ({ current, previous }) =>
        figures([
          ["Visiteurs", number(current.users), change(current.users, previous.users)],
          ["Visites", number(current.sessions), change(current.sessions, previous.sessions)],
          ["Pages vues", number(current.views), change(current.views, previous.views)],
        ]) + small(e(compare)), "Trafic"),
      block(data.health, (health) =>
        figures([
          ["Pages en ligne", `${health.pageCount - health.failures.length}/${health.pageCount}`],
          ["Réponse médiane", health.medianMs === null ? "n. c." : `${number(health.medianMs)} ms`],
          ["Studio privé", health.studioClosed ? "Fermé" : "OUVERT"],
        ]) + small("État relevé au moment de la génération du rapport.") +
        (health.failures.length ? list(health.failures.map(({ url, status }) => `${e(url)} : ${status || "aucune réponse"}`)) : ""), "Santé technique"),
    ]],
    ["LinkedIn", [
      block(data.linkedIn, ({ range: dates, posts }) =>
        small(`Publications ${range(dates)}.`) +
        (posts.length
          ? limited(posts, 5, (post) => `${e(post.title)} : ${number(post.impressions)} impressions, ${number(post.interactions)} interactions`)
          : paragraph("Aucune publication enregistrée sur cette période.")), "Publications"),
    ]],
    ["Prospects professionnels qualifiés", [
      block(data.leads, ({ added, qualified }) =>
        paragraph(`${added} prospect(s) ajouté(s), dont ${qualified.length} qualifié(s).`) +
        (qualified.length ? limited(qualified, 8, (row) => `<strong>${e(row.Entreprise)}</strong>, source : ${e(row.Source || "n. c.")}. ${e(row["Prochaine action"])}`) : ""), "Prospects"),
    ]],
    ["Appels d’offres", [
      `<h3 style="margin:0 0 8px;font:600 15px/1.4 ${sans};color:${brown}">Marchés publics, Île-de-France (BOAMP)</h3>`,
      block(data.publicTenders, ({ notices }) => {
        const fresh = notices.filter(({ isNew }) => isNew).length;
        return paragraph(`${notices.length} consultation(s) ouverte(s) à examiner, dont ${fresh} publiée(s) ${period.kind === "mensuel" ? "pendant le mois" : "depuis la veille"}.`) +
          limited(notices, period.kind === "mensuel" ? 15 : 8, (notice) =>
            `${link(notice.url, notice.title)}<br><span style="font-size:13px;color:${brown}">${e(notice.buyer)} (${e(notice.departments.join(", "))}). Réponse avant le ${e(formatDay(notice.deadline))}. Pertinence ${e(notice.relevance)}${notice.isNew ? ". <strong>Nouveau</strong>" : ""}</span>`) +
          small("Pertinence estimée d’après les mots de l’objet : à confirmer à la lecture du dossier.");
      }, "BOAMP"),
      `<h3 style="margin:14px 0 8px;font:600 15px/1.4 ${sans};color:${brown}">Marchés européens, France entière (TED)</h3>`,
      block(data.europeanTenders, ({ notices }) =>
        paragraph(`${notices.length} consultation(s) ouverte(s) à examiner, dont ${notices.filter(({ local }) => local).length} en Île-de-France et ${notices.filter(({ isNew }) => isNew).length} nouvelle(s).`) +
        (notices.length ? limited(notices, 8, (notice) =>
          `${link(notice.url, notice.title)}<br><span style="font-size:13px;color:${brown}">${e(notice.buyer)}. Réponse avant le ${e(formatDay(notice.deadline))}${notice.local ? ". Île-de-France" : ""}${notice.isNew ? ". <strong>Nouveau</strong>" : ""}</span>`) : ""), "TED"),
      `<h3 style="margin:14px 0 8px;font:600 15px/1.4 ${sans};color:${brown}">Consultations privées</h3>`,
      block(data.privateTenders, ({ open }) =>
        open.length
          ? limited(open, 8, (tender) => `${link(tender.url, tender.title)}<br><span style="font-size:13px;color:${brown}">${e(tender.buyer)}. ${tender.deadline ? `Réponse avant le ${e(formatDay(tender.deadline))}` : "Échéance non communiquée"}</span>`)
          : paragraph("Aucune consultation privée ouverte dans le classeur."), "Consultations privées"),
    ]],
    ["Entreprises à approcher en Île-de-France", [
      block(data.companies, ({ companies }) =>
        companies.length
          ? limited(companies, 10, (company) =>
              `${link(company.url, company.name)}, ${e(company.city)}<br><span style="font-size:13px;color:${brown}">${e(company.segment)}. ${e(company.event)}, annonce du ${e(formatDay(company.date))}</span>`) +
            small("Annonces légales officielles (BODACC). Pistes à qualifier : aucun message n’est envoyé.")
          : paragraph("Aucune nouvelle annonce correspondante."), "BODACC"),
    ]],
    ["Salons professionnels", [
      block(data.fairs, ({ fairs }) =>
        fairs.length
          ? limited(fairs, 6, (fair) =>
              `${link(fair.url, fair.name)}, ${e(fair.city)} (${e(fair.country)}) : ${e(range(fair))}<br><span style="font-size:13px;color:${brown}">${e(fair.audience)}. ${fair.days > 0 ? `Dans ${fair.days} jours` : "En cours"}. ${fair.confirmed ? "Date vérifiée ce jour sur le site officiel" : fair.confirmed === false ? "<strong>Date à revérifier</strong>" : "Date à confirmer sur le site officiel"}</span>`)
          : paragraph("Aucun salon suivi dans les douze prochains mois."), "Salons"),
    ]],
    ["Prospection commerciale et réponses", [
      block(data.outreach, ({ sent, followUps, replies, waiting }) =>
        figures([["Envois", number(sent)], ["Relances", number(followUps)], ["Réponses reçues", number(replies.length)], ["À traiter", number(waiting.length)]]), "Prospection"),
    ]],
    ["Demandes de devis et suivi commercial", [
      block(data.siteRequests, ({ received, waiting }) =>
        paragraph(`${received.length} demande(s) reçue(s) par le site, ${waiting.length} à traiter.`) +
        (received.length ? limited(received, 8, (row) => `<strong>${e(row["Référence"])}</strong>, ${e(row.Travaux)}, ${e(row.Localisation)}. Budget : ${e(row.Budget)}`) : ""), "Demandes du site"),
      block(data.quotes, ({ received, stages }) =>
        paragraph(`${received.length} nouvelle(s) demande(s) sur la période.`) +
        (stages.length
          ? list(stages.map((stage) => `${e(stage.name)} : ${stage.count} dossier(s), ${euros(stage.total)}${stage.unknown ? `, ${stage.unknown} montant(s) non renseigné(s)` : ""}`))
          : paragraph("Aucun devis en cours dans le classeur.")), "Devis"),
    ]],
  ];
}

export const reportTitle = ({ period }) =>
  period.kind === "mensuel" ? `Rapport mensuel, ${period.label}` : `Rapport quotidien, ${period.label}`;

/** `logoSource` : « cid:logo-zadar » dans l'e-mail, image intégrée dans l'aperçu et le PDF. */
export function renderHtml(report, logoSource = `data:image/png;base64,${logoBase64}`) {
  const { list: actions, more } = report.priorities;
  const absent = Object.values(report.data).filter(({ status }) => status !== "ok").length;
  const generated = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", dateStyle: "long", timeStyle: "short" }).format(report.generatedAt);
  const heading = report.period.kind === "mensuel" ? "Priorités à venir" : "Priorités du jour";
  return `<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(reportTitle(report))}</title>
<style>@page{size:A4;margin:12mm}@media print{.section{padding-top:16px!important;padding-bottom:6px!important}body,.page{background:#fff!important;padding:0!important}li,table table,h2,h3{break-inside:avoid}h2,h3{break-after:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}@media(max-width:480px){.section{padding-left:20px!important;padding-right:20px!important}}</style></head>
<body style="margin:0;background:${canvas}"><table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" style="background:${canvas};padding:24px 0"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:680px;background:#ffffff;text-align:left">
<tr><td class="section" bgcolor="${ink}" style="background:${ink};padding:26px 32px;border-bottom:3px solid ${copper}"><table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="padding-right:20px"><img src="${logoSource}" width="88" height="87" alt="Atelier ZADAR" style="display:block;border:0"></td><td><h1 style="margin:0 0 4px;font:400 29px/1.15 ${serif};color:#ffffff">${report.period.kind === "mensuel" ? "Rapport mensuel" : "Rapport quotidien"}</h1><p style="margin:0;font:15px/1.4 ${sans};color:#e3dace">Activité : ${e(report.period.label)}</p></td></tr></table></td></tr>
<tr><td class="section" style="padding:26px 32px 14px"><h2 style="margin:0 0 14px;font:400 25px/1.2 ${serif};color:${ink}">${heading}</h2>${
    actions.length ? list(actions.map(e)) : paragraph("Aucune action urgente dans les données disponibles.")
  }${more ? small(`Et ${more} autre(s) action(s) dans les sections ci-dessous.`) : ""}${absent ? small(`${absent} source(s) sur ${Object.keys(report.data).length} non disponible(s) : elles sont signalées dans le rapport.`) : ""}</td></tr>
${sections(report).map(([title, parts]) => section(title, parts.join(""))).join("\n")}
<tr><td class="section" style="padding:20px 32px 28px;border-top:1px solid ${line}">${small(`Généré le ${e(generated)}, heure de Paris. Document interne et confidentiel.`)}</td></tr>
</table></td></tr></table></body></html>`;
}

/** Version texte de l'e-mail, tirée du même contenu. */
export function renderText(report) {
  return renderHtml(report, "")
    .replace(/<(style|title)[\s\S]*?<\/\1>/g, "")
    .replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, "$2 ($1)")
    .replace(/<li[^>]*>/g, "\n- ")
    .replace(/<h2[^>]*>/g, "\n\n## ")
    .replace(/<\/td><td/g, " | <td")
    .replace(/<(br|\/p|\/h1|\/h2|\/h3|\/ul|\/tr)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(code))
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

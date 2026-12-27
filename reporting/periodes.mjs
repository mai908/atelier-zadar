// Dates civiles « AAAA-MM-JJ », toujours calculées à l'heure de Paris.
const zone = "Europe/Paris";

export const parisDay = (now) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export const parisHour = (now) =>
  Number(new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "2-digit", hourCycle: "h23" }).format(now));

export function addDays(day, count) {
  const date = new Date(`${day}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + count);
  return date.toISOString().slice(0, 10);
}

export const formatDay = (day, options = { day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", ...options }).format(new Date(`${day}T12:00:00Z`));

const firstOfMonth = (day) => `${day.slice(0, 7)}-01`;

/** Rapport quotidien : la veille. Rapport mensuel : le dernier mois civil complet. */
export function reportPeriod(kind, now) {
  const today = parisDay(now);
  if (kind === "mensuel") {
    const end = addDays(firstOfMonth(today), -1);
    const start = firstOfMonth(end);
    const previousEnd = addDays(start, -1);
    return {
      kind, today, start, end,
      previous: { start: firstOfMonth(previousEnd), end: previousEnd },
      label: formatDay(start, { month: "long", year: "numeric" }),
      comparison: "mois précédent",
    };
  }
  const day = addDays(today, -1);
  const lastWeek = addDays(day, -7);
  return {
    kind: "quotidien", today, start: day, end: day,
    previous: { start: lastWeek, end: lastWeek },
    label: formatDay(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
    comparison: "même jour, semaine précédente",
  };
}

/** Accepte 27/12/2026 et 2026-12-27 ; `null` si la cellule n'est pas une date réelle. */
export function parseDay(value) {
  const text = String(value ?? "").trim();
  const french = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  const day = french
    ? `${french[3]}-${french[2].padStart(2, "0")}-${french[1].padStart(2, "0")}`
    : text.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (!day) return null;
  const date = new Date(`${day}T12:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(day) ? day : null;
}

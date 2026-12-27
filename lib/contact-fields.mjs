// Règles communes au formulaire (navigateur) et à la route d'envoi (serveur).
export const workTypes = [
  "Menuiserie sur mesure",
  "Agencement intérieur",
  "Mobilier personnalisé",
  "Rénovation intérieure",
  "Construction et aménagement",
  "Autre demande",
];
export const budgets = ["Moins de 5 000 €", "5 000 € – 15 000 €", "15 000 € – 30 000 €", "Plus de 30 000 €"];
export const limits = { fullName: 120, phone: 40, email: 254, location: 120, description: 4000 };

const required = {
  fullName: "Indiquez votre nom.",
  phone: "Indiquez un numéro de téléphone.",
  email: "Indiquez votre adresse e-mail.",
  location: "Indiquez la localisation du projet.",
  description: "Décrivez votre projet en quelques mots.",
};

/** Vérifie une demande. `errors` associe chaque champ refusé à un message destiné au visiteur. */
export function checkContact(payload) {
  const read = (name) => {
    const value = typeof payload?.[name] === "string" ? payload[name].trim() : "";
    // Une seule ligne partout, sauf dans la description.
    return name === "description" ? value : value.replace(/\s+/g, " ");
  };
  const request = Object.fromEntries([...Object.keys(limits), "workType", "budget"].map((name) => [name, read(name)]));
  const errors = {};
  for (const [name, limit] of Object.entries(limits)) {
    if (!request[name]) errors[name] = required[name];
    else if (request[name].length > limit) errors[name] = `Ce champ est limité à ${limit} caractères.`;
  }
  if (!errors.email && !/^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\.]{2,}$/.test(request.email)) {
    errors.email = "Cette adresse e-mail ne semble pas valide.";
  }
  if (!errors.phone && (!/^[+\d\s().-]+$/.test(request.phone) || request.phone.replace(/\D/g, "").length < 8)) {
    errors.phone = "Ce numéro de téléphone ne semble pas valide.";
  }
  if (!workTypes.includes(request.workType)) errors.workType = "Choisissez une nature de travaux.";
  if (request.budget && !budgets.includes(request.budget)) errors.budget = "Choisissez un budget de la liste.";
  if (!errors.description && (request.description.match(/https?:\/\/|www\./gi) ?? []).length > 2) {
    errors.description = "Deux liens au maximum, merci.";
  }
  if (payload?.privacyConsent !== true) errors.privacyConsent = "Votre accord est nécessaire pour traiter la demande.";
  return { request, errors };
}

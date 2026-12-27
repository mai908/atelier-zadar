// Montage des quatre films. L'image (Remotion) et le son (audio.mjs) lisent la même
// grille de temps : chaque coupe, voix et effet est donc calé au même battement.
//
// Caméra : [centre x, centre y, largeur visible] en fraction de la photographie.

export const FPS = 30;

export const films = [
  {
    id: "lart-de-transformer",
    title: "L’art de transformer",
    beat: 24,
    beats: 64,
    outro: 56,
    intro: 3,
    posterFrame: 1290,
    voice: [
      { id: "f1_0", at: 5, text: "Chaque espace possède un potentiel." },
      { id: "f1_1", at: 10, text: "Chez Atelier Zadar, nous lui donnons une nouvelle dimension." },
      { id: "f1_2", at: 18, text: "De la conception aux dernières finitions, nous réunissons les savoir-faire nécessaires pour transformer votre intérieur." },
      { id: "f1_3", at: 32, text: "Une vision globale, une fabrication sur mesure et une attention portée à chaque détail." },
      { id: "f1_4", at: 56.6, text: "Atelier Zadar. L’art de transformer." },
    ],
    shots: [
      { at: 3, kind: "full", photo: "niche-eclairee-detail", from: [0.5, 0.3, 0.86], to: [0.54, 0.6, 0.94], enter: "light" },
      { at: 6, kind: "full", photo: "etageres-courbes-detail", from: [0.5, 0.36, 0.82], to: [0.5, 0.42, 0.7], enter: "dissolve" },
      { at: 9, kind: "full", photo: "applique-terracotta-detail", from: [0.55, 0.44, 0.86], to: [0.55, 0.42, 0.78], enter: "dissolve", focus: true },
      { at: 12, kind: "full", photo: "arche-pierre-retroeclairee", from: [0.54, 0.66, 0.92], to: [0.54, 0.34, 0.92], enter: "line" },
      { at: 16, kind: "full", photo: "bar-vue-ensemble", from: [0.52, 0.42, 1], to: [0.56, 0.52, 0.9], enter: "light", hit: true },
      { at: 20, kind: "panels", tone: "dark", enter: "dissolve", items: [
        { photo: "console-pierre-et-bois", rect: [150, 110, 520, 860], from: [0.42, 0.5, 0.82], to: [0.42, 0.46, 0.74] },
        { photo: "bar-vue-de-face", rect: [710, 110, 1060, 860], from: [0.5, 0.55, 1], to: [0.5, 0.5, 0.92], delay: 8 },
      ] },
      { at: 24, kind: "full", photo: "preparation-decoupe", from: [0.4, 0.3, 1], to: [0.5, 0.56, 0.9], enter: "whip", sfx: "handsaw" },
      { at: 28, kind: "full", photo: "arches-bois-en-fabrication", from: [0.42, 0.52, 0.96], to: [0.54, 0.52, 0.86], enter: "dissolve", sfx: "plane" },
      { at: 31, kind: "full", photo: "finition-plateau-vernis", from: [0.55, 0.36, 0.86], to: [0.5, 0.46, 0.94], enter: "cut", sweep: true },
      { at: 34, kind: "full", photo: "bureau-vue-ensemble", from: [0.5, 0.45, 1], to: [0.48, 0.56, 0.9], enter: "line", hit: true },
      { at: 38, kind: "panels", tone: "ivory", enter: "dissolve", items: [
        { photo: "chambre-verte-tete-de-lit", rect: [120, 140, 530, 800], from: [0.5, 0.5, 0.84], to: [0.5, 0.46, 0.92] },
        { photo: "chambre-terracotta-vue-ensemble", rect: [695, 90, 530, 900], from: [0.62, 0.56, 0.72], to: [0.56, 0.54, 0.76], delay: 7 },
        { photo: "chambre-capitonnee-tete-de-lit", rect: [1270, 140, 530, 800], from: [0.5, 0.48, 0.92], to: [0.5, 0.5, 0.84], delay: 14 },
      ] },
      { at: 42, kind: "full", photo: "salon-tables-basses", from: [0.44, 0.42, 1], to: [0.52, 0.6, 0.94], enter: "dissolve" },
      { at: 46, kind: "full", photo: "entree-vue-ensemble", from: [0.52, 0.66, 0.94], to: [0.56, 0.44, 0.9], enter: "light" },
      { at: 49, kind: "full", photo: "chambre-claire-vue-jardin", from: [0.42, 0.5, 0.94], to: [0.52, 0.56, 1], enter: "dissolve" },
      { at: 52, kind: "full", photo: "bar-ouverture-salon", from: [0.44, 0.54, 0.86], to: [0.5, 0.5, 1], enter: "dissolve", hit: true },
    ],
  },
  {
    id: "la-matiere-prend-vie",
    title: "La matière prend vie",
    beat: 20,
    beats: 60,
    outro: 53.5,
    intro: 3,
    posterFrame: 625,
    voice: [
      { id: "f2_0", at: 5, text: "Tout commence par la matière." },
      { id: "f2_1", at: 10, text: "Le bois, les outils, le geste précis." },
      { id: "f2_2", at: 20, text: "Dans notre propre atelier, nous donnons forme aux idées et fabriquons des solutions adaptées à chaque projet." },
      { id: "f2_3", at: 37.5, text: "Le savoir-faire ne se raconte pas seulement." },
      { id: "f2_4", at: 46, text: "Il se voit dans chaque détail." },
    ],
    shots: [
      { at: 3, kind: "full", photo: "finition-plateau-vernis", from: [0.44, 0.52, 0.4], to: [0.58, 0.48, 0.42], enter: "light", focus: true, sfx: "plane" },
      { at: 7, kind: "full", photo: "essais-de-teinte", from: [0.5, 0.52, 0.86], to: [0.5, 0.44, 0.8], enter: "cut", sfx: "chisel" },
      { at: 10, kind: "full", photo: "scie-a-panneaux", from: [0.5, 0.36, 0.5], to: [0.5, 0.56, 0.54], enter: "cut", sfx: "click" },
      { at: 12, kind: "full", photo: "etabli-et-outils", from: [0.5, 0.66, 0.66], to: [0.56, 0.68, 0.6], enter: "cut", sfx: "click" },
      { at: 14, kind: "panels", tone: "dark", enter: "cut", sfx: "chisel", items: [
        { photo: "panneau-ajoure", rect: [980, 0, 940, 1080], from: [0.56, 0.4, 0.86], to: [0.52, 0.5, 0.94] },
        { photo: "panneau-ajoure", rect: [90, 160, 800, 760], from: [0.5, 0.36, 0.44], to: [0.6, 0.42, 0.5], delay: 6 },
      ] },
      { at: 18, kind: "full", photo: "preparation-decoupe", from: [0.42, 0.2, 0.62], to: [0.5, 0.3, 0.72], enter: "whip", ramp: true, sfx: "tablesaw" },
      { at: 20, kind: "full", photo: "comptoir-et-plaqueuse", from: [0.6, 0.22, 0.9], to: [0.5, 0.28, 0.98], enter: "cut", sfx: "click" },
      { at: 22, kind: "full", photo: "machine-et-rangements", from: [0.4, 0.6, 0.8], to: [0.52, 0.55, 0.92], enter: "cut", sfx: "bandsaw" },
      { at: 25, kind: "strips", enter: "cut", sfx: "impact", items: [
        { photo: "arches-bois-en-fabrication", from: [0.32, 0.5, 0.34], to: [0.36, 0.5, 0.36] },
        { photo: "claustra-courbe", from: [0.52, 0.5, 0.32], to: [0.52, 0.52, 0.34] },
        { photo: "cloison-courbe-detail", from: [0.5, 0.42, 0.5], to: [0.5, 0.46, 0.56] },
        { photo: "comptoirs-a-motifs", from: [0.62, 0.72, 0.26], to: [0.66, 0.72, 0.28] },
      ] },
      { at: 29, kind: "full", photo: "arches-bois-en-fabrication", from: [0.36, 0.52, 0.84], to: [0.54, 0.52, 0.94], enter: "line", sfx: "plane" },
      { at: 32, kind: "full", photo: "assemblage-plateau-circulaire", from: [0.5, 0.42, 0.92], to: [0.5, 0.58, 0.98], enter: "cut", sfx: "impact" },
      { at: 35, kind: "full", photo: "comptoirs-a-motifs", from: [0.4, 0.66, 0.62], to: [0.62, 0.66, 0.66], enter: "whip", ramp: true, sfx: "bandsaw" },
      { at: 38, kind: "full", photo: "atelier-vue-panoramique", from: [0.4, 0.58, 0.72], to: [0.44, 0.55, 0.86], enter: "dissolve", hit: true },
      { at: 42, kind: "wipe", photo: "table-avant-teinte-des-pieds", after: "table-teintee", from: [0.5, 0.5, 1], to: [0.5, 0.48, 0.94], enter: "cut", sfx: "plane" },
      { at: 46, kind: "full", photo: "finition-plateau-vernis", from: [0.5, 0.4, 1], to: [0.52, 0.46, 0.84], enter: "dissolve", sweep: true },
      { at: 49, kind: "full", photo: "bureau-vue-ensemble", from: [0.46, 0.4, 0.86], to: [0.48, 0.54, 1], enter: "light", hit: true },
    ],
  },
  {
    id: "des-interieurs-d-exception",
    title: "Des intérieurs d’exception",
    beat: 30,
    beats: 45,
    outro: 39,
    intro: 3,
    posterFrame: 850,
    voice: [
      { id: "f3_0", at: 4, text: "Des lignes harmonieuses." },
      { id: "f3_1", at: 7.6, text: "Des matières choisies avec soin." },
      { id: "f3_2", at: 11.2, text: "Des espaces pensés pour votre quotidien." },
      { id: "f3_3", at: 18.6, text: "Chaque réalisation traduit une rencontre entre fonctionnalité, esthétique et savoir-faire." },
      { id: "f3_4", at: 38, text: "Atelier Zadar, des intérieurs conçus pour vous." },
    ],
    shots: [
      { at: 3, kind: "panels", tone: "ivory", enter: "line", label: "Lignes", items: [
        { photo: "bureau-vue-ensemble", rect: [1010, 90, 720, 900], from: [0.5, 0.42, 1], to: [0.5, 0.48, 0.9] },
        { photo: "etageres-courbes-detail", rect: [610, 420, 340, 470], from: [0.5, 0.34, 0.6], to: [0.5, 0.46, 0.66], delay: 12 },
      ] },
      { at: 7, kind: "panels", tone: "ivory", enter: "dissolve", label: "Matières", side: "right", items: [
        { photo: "console-pierre-et-bois", rect: [190, 90, 720, 900], from: [0.46, 0.54, 0.96], to: [0.44, 0.48, 0.86] },
        { photo: "entree-vue-ensemble", rect: [970, 190, 340, 470], from: [0.2, 0.36, 0.4], to: [0.24, 0.42, 0.44], delay: 12 },
      ] },
      { at: 11, kind: "full", photo: "chambre-terracotta-vue-ensemble", from: [0.54, 0.4, 1], to: [0.56, 0.6, 0.94], enter: "light" },
      { at: 15, kind: "full", photo: "chambre-claire-vue-jardin", from: [0.6, 0.54, 0.9], to: [0.48, 0.56, 1], enter: "dissolve" },
      { at: 18, kind: "full", photo: "salon-mur-multimedia", from: [0.5, 0.36, 1], to: [0.52, 0.6, 0.96], enter: "line", hit: true },
      { at: 22, kind: "panels", tone: "dark", enter: "dissolve", label: "Salle d’eau", items: [
        { photo: "salle-d-eau-bois-et-marbre", rect: [1010, 0, 910, 1080], from: [0.5, 0.42, 1], to: [0.5, 0.56, 0.92] },
        { photo: "salle-d-eau-bois-et-marbre", rect: [610, 420, 340, 470], from: [0.34, 0.5, 0.34], to: [0.38, 0.56, 0.38], delay: 12 },
      ] },
      { at: 26, kind: "full", photo: "bar-ilot-et-vitrines", from: [0.44, 0.3, 0.98], to: [0.56, 0.4, 0.92], enter: "light", hit: true },
      { at: 30, kind: "panels", tone: "ivory", enter: "dissolve", items: [
        { photo: "chambre-verte-tete-de-lit", rect: [150, 90, 780, 900], from: [0.5, 0.52, 0.92], to: [0.5, 0.48, 1] },
        { photo: "chambre-capitonnee-tete-de-lit", rect: [990, 90, 780, 900], from: [0.5, 0.48, 1], to: [0.5, 0.52, 0.92], delay: 10 },
      ] },
      { at: 33, kind: "full", photo: "meuble-courbe-et-vasque", from: [0.4, 0.46, 0.94], to: [0.5, 0.56, 1], enter: "line" },
      { at: 36, kind: "full", photo: "entree-vue-ensemble", from: [0.5, 0.7, 1], to: [0.54, 0.44, 0.94], enter: "dissolve" },
    ],
  },
  {
    id: "du-projet-a-la-realite",
    title: "Du projet à la réalité",
    beat: 18,
    beats: 74,
    outro: 66,
    intro: 4,
    posterFrame: 735,
    voice: [
      { id: "f4_0", at: 7, text: "Rénover, c’est bien plus que transformer un espace." },
      { id: "f4_1", at: 16.5, text: "C’est coordonner les savoir-faire, maîtriser les étapes et donner vie à une vision." },
      { id: "f4_2", at: 45, text: "De notre atelier à votre intérieur, Atelier Zadar vous accompagne dans la réalisation de votre projet." },
    ],
    shots: [
      { at: 4, kind: "full", photo: "preparation-decoupe", from: [0.46, 0.62, 0.9], to: [0.44, 0.36, 1], enter: "light", chapter: ["01", "Préparer", "À l’atelier"], sfx: "handsaw" },
      { at: 10, kind: "full", photo: "atelier-vu-de-haut", from: [0.5, 0.36, 1], to: [0.5, 0.58, 0.92], enter: "cut", sfx: "click" },
      { at: 14, kind: "full", photo: "etabli-et-outils", from: [0.4, 0.6, 0.86], to: [0.54, 0.6, 0.94], enter: "whip", ramp: true, sfx: "tablesaw" },
      { at: 18, kind: "full", photo: "assemblage-menuiserie", from: [0.42, 0.52, 0.92], to: [0.58, 0.54, 0.84], enter: "line", chapter: ["02", "Fabriquer", "À l’atelier"], sfx: "impact" },
      { at: 23, kind: "full", photo: "porte-vitree-en-atelier", from: [0.72, 0.26, 0.56], to: [0.72, 0.46, 0.56], enter: "cut", sfx: "chisel" },
      { at: 26, kind: "full", photo: "meubles-modulaires", from: [0.4, 0.54, 0.9], to: [0.52, 0.54, 0.98], enter: "cut", sfx: "impact" },
      { at: 29, kind: "full", photo: "enfilade-en-cours-de-pose", from: [0.46, 0.7, 0.62], to: [0.52, 0.64, 0.78], enter: "dissolve", chapter: ["03", "Poser", "Un intérieur sous les toits"], sfx: "click" },
      { at: 34, kind: "wipe", photo: "enfilade-en-cours-de-pose", after: "enfilade-achevee", from: [0.52, 0.56, 1], to: [0.5, 0.58, 0.96], enter: "cut", caption: "Le même ouvrage, de la pose à l’achèvement", sfx: "plane" },
      { at: 41, kind: "video", start: 11, enter: "line", rect: [1090, 0, 612, 1080], speed: [1.5, 0.85], photo: "entree-banc-et-rangements", photoRect: [218, 110, 700, 860], from: [0.42, 0.5, 0.9], to: [0.46, 0.5, 0.8] },
      { at: 48, kind: "video", start: 22.5, enter: "dissolve", rect: [218, 0, 612, 1080], speed: [1, 0.8], photo: "entree-panneaux-bois", photoRect: [1002, 110, 700, 860], from: [0.42, 0.52, 0.92], to: [0.4, 0.46, 1] },
      { at: 54, kind: "full", photo: "miroir-retroeclaire-console", from: [0.48, 0.52, 0.94], to: [0.5, 0.46, 1], enter: "light", chapter: ["04", "Habiter", "Un intérieur sous les toits"], hit: true },
      { at: 58, kind: "full", photo: "enfilade-achevee", from: [0.42, 0.54, 0.92], to: [0.5, 0.58, 1], enter: "dissolve", chapter: ["04", "Habiter", "Un intérieur sous les toits"], keepChapter: true },
      { at: 62, kind: "full", photo: "entree-panneaux-bois", from: [0.44, 0.44, 1], to: [0.52, 0.5, 0.94], enter: "dissolve", chapter: ["04", "Habiter", "Un intérieur sous les toits"], keepChapter: true },
    ],
  },
];

export const filmFrames = (film) => film.beat * film.beats;
export const filmSeconds = (film) => filmFrames(film) / FPS;
export const beatFrame = (film, beat) => Math.round(film.beat * beat);
export const TRANSITION = { cut: 0, dissolve: 18, light: 22, line: 20, whip: 10 };

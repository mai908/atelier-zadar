import { FPS, filmFrames, films as timelines } from "../films/timelines.mjs";

const texts = {
  "lart-de-transformer": {
    eyebrow: "Le film de la maison",
    description:
      "De la matière brute aux intérieurs achevés, le regard d’Atelier ZADAR sur la rénovation et le sur-mesure.",
  },
  "la-matiere-prend-vie": {
    eyebrow: "L’atelier",
    description:
      "Le bois, les outils, le geste : au cœur de notre propre atelier de menuiserie.",
  },
  "des-interieurs-d-exception": {
    eyebrow: "Les réalisations",
    description:
      "Salons, chambres, entrée et salle d’eau : lignes, matières et lumière de nos agencements.",
  },
  "du-projet-a-la-realite": {
    eyebrow: "La rénovation",
    description:
      "Préparer, fabriquer, poser, habiter : les savoir-faire qui accompagnent un projet.",
  },
};

export const films = timelines.map((film) => {
  const seconds = Math.round(filmFrames(film) / FPS);
  return {
    id: film.id,
    title: film.title,
    ...texts[film.id],
    seconds,
    duration: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
    src: `/films/${film.id}.mp4`,
    poster: `/films/${film.id}.webp`,
    subtitles: `/films/${film.id}.fr.vtt`,
    transcript: film.voice.map((line) => line.text).join(" "),
  };
});

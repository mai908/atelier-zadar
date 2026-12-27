import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Atelier ZADAR",
    short_name: "ZADAR",
    description: "Menuiserie sur mesure, agencement intérieur, rénovation et construction.",
    lang: "fr",
    start_url: "/",
    display: "browser",
    background_color: "#f5f2ed",
    theme_color: "#292624",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }],
  };
}

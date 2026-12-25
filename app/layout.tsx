import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";

const headingFont = Cormorant_Garamond({
  weight: ["400", "500", "600"],
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const bodyFont = Manrope({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.atelierzadar.fr"),
  title: {
    default: "Atelier ZADAR — Menuiserie & agencement sur mesure",
    template: "%s | Atelier ZADAR",
  },
  description:
    "Menuiserie sur mesure, agencement intérieur, rénovation et construction. Atelier ZADAR façonne des espaces singuliers à Paris et en Île-de-France.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Atelier ZADAR",
    title: "Atelier ZADAR — L’art du bois, l’excellence de l’espace",
    description:
      "Menuiserie sur mesure, agencement intérieur, rénovation et construction.",
    url: "/",
    images: [
      {
        url: "/PHOTO-2025-10-05-21-42-02.jpg",
        width: 2048,
        height: 1536,
        alt: "Agencement intérieur réalisé par l’Atelier ZADAR",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Atelier ZADAR — L’art du bois, l’excellence de l’espace",
    description:
      "Menuiserie sur mesure, agencement intérieur, rénovation et construction.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body>{children}</body>
    </html>
  );
}

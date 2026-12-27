import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Page introuvable" };

// Cible de proxy.ts pour les réalisations inconnues : page prérendue avec un statut 404.
export default function UnknownPage() {
  notFound();
}

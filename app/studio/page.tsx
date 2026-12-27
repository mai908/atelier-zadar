import { Suspense } from "react";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import manifestData from "../../public/media-manifest.json";
import Dashboard from "../dashboard";
import type { MediaManifest } from "@/lib/media-types";
import { studioAccess } from "@/lib/studio-auth.mjs";

export const metadata = {
  title: "ZADAR Studio",
  robots: { index: false, follow: false },
};

// Second contrôle, en plus de proxy.ts : les données ne partent jamais sans autorisation.
async function ProtectedDashboard() {
  if (studioAccess(await headers()) !== "ok") notFound();
  return <Dashboard manifest={manifestData as MediaManifest} />;
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="studio-loading">ZADAR <span>STUDIO</span> <i>Préparation du studio…</i></div>}>
      <ProtectedDashboard />
    </Suspense>
  );
}

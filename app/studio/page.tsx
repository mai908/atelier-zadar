import { Suspense } from "react";
import manifestData from "../../public/media-manifest.json";
import Dashboard from "../dashboard";
import type { MediaManifest } from "@/lib/media-types";

export const metadata = {
  title: "ZADAR Studio",
  robots: { index: false, follow: false },
};

export default function StudioPage() {
  const manifest = manifestData as MediaManifest;
  return (
    <Suspense fallback={<div className="studio-loading">ZADAR <span>STUDIO</span> <i>Préparation du studio…</i></div>}>
      <Dashboard manifest={manifest} />
    </Suspense>
  );
}

import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-frame";
import SiteMotion from "@/components/site-motion";
import { JsonLd } from "@/components/structured-data";
import { siteGraph } from "@/lib/structured-data.mjs";
import "./site.css";

export default function PublicSiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell">
      <JsonLd nodes={siteGraph()} />
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <SiteHeader />
      <main id="contenu">{children}</main>
      <SiteFooter />
      <SiteMotion />
    </div>
  );
}

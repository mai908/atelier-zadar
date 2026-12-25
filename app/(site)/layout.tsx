import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/site-frame";
import SiteMotion from "@/components/site-motion";
import "./site.css";

export default function PublicSiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="site-shell">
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

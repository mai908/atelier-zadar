import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ActiveNavLinks, NavLinksList } from "@/components/nav-links";

// Déclinaison du logo original pour fonds sombres (scripts/build-logo-dark.mjs).
export const brandLogo = "/media/marque/zadar-logo-fond-sombre.webp";

const navigation = [
  { href: "/", label: "Accueil", icon: "home" },
  { href: "/realisations", label: "Nos réalisations", icon: "building" },
  { href: "/galerie", label: "Galerie", icon: "gallery" },
  { href: "/atelier", label: "Notre atelier & savoir-faire", icon: "atelier" },
  { href: "/contact", label: "À propos & contact", icon: "contact" },
] as const;

function NavigationIcon({
  name,
}: {
  name: (typeof navigation)[number]["icon"];
}) {
  const shapes = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v12h14V9M9 21v-7h6v7" />
      </>
    ),
    building: (
      <>
        <path d="M4 21V5l8-3 8 3v16" />
        <path d="M8 8h2m4 0h2m-8 4h2m4 0h2m-8 4h2m4 0h2M3 21h18" />
      </>
    ),
    gallery: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="1" />
        <circle cx="8" cy="9" r="1.5" />
        <path d="m4 17 5-5 3 3 3-4 5 6" />
      </>
    ),
    atelier: (
      <>
        <path d="M3 9h18v7H3zM6 9V6h12v3M6 16v4m12-4v4" />
        <path d="M8 12h.01M12 12h.01M16 12h.01" />
      </>
    ),
    contact: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="1" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
  }[name];

  return (
    <svg
      className="navigation-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {shapes}
    </svg>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="site-brand" href="/" aria-label="Atelier ZADAR, accueil">
        <Image
          src={brandLogo}
          alt="Logo Atelier ZADAR — Menuiserie, Rénovation, Construction"
          width={1261}
          height={1247}
          priority
          sizes="(max-width: 380px) 156px, (max-width: 640px) 156px, (max-width: 820px) 166px, (max-width: 1120px) 218px, 272px"
        />
      </Link>
      <nav className="desktop-navigation" aria-label="Navigation principale">
        <NavigationLinks />
      </nav>
      <Link
        className="button button-small header-cta"
        href="/contact#demande-de-devis"
        aria-label="Demander un devis"
      >
        <span className="header-cta-label">Demander un devis</span>
        <span className="header-cta-mobile-label">Devis</span>
        <span aria-hidden="true">↗</span>
      </Link>
      <MobileNavigation />
    </header>
  );
}

function NavigationLinks() {
  const links = navigation.map(({ href, label, icon }) => ({
    href,
    label,
    icon: <NavigationIcon name={icon} />,
  }));
  return (
    <Suspense fallback={<NavLinksList links={links} />}>
      <ActiveNavLinks links={links} />
    </Suspense>
  );
}

function MobileNavigation() {
  return (
    <details className="mobile-navigation">
      <summary aria-label="Ouvrir le menu de navigation">
        <span className="menu-label">Menu</span>
        <span className="menu-icon" aria-hidden="true">
          <i />
          <i />
        </span>
      </summary>
      <nav aria-label="Navigation mobile">
        <NavigationLinks />
        <Link className="mobile-quote-link" href="/contact#demande-de-devis">
          Parlons de votre projet <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </details>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link href="/" aria-label="Atelier ZADAR, accueil">
            <Image
              src={brandLogo}
              alt=""
              width={1261}
              height={1247}
              sizes="72px"
            />
          </Link>
          <p>Menuiserie · Rénovation · Construction</p>
          <p className="footer-description">
            Entreprise générale de rénovation et d’aménagement intérieur,
            Atelier ZADAR coordonne vos travaux et conçoit vos ouvrages sur
            mesure dans son atelier bois intégré.
          </p>
          <p className="footer-claim">L’art du bois, l’excellence de l’espace.</p>
        </div>
        <div className="footer-column">
          <span className="eyebrow">Explorer</span>
          <Link href="/services">Nos services</Link>
          <Link href="/realisations">Nos réalisations</Link>
          <Link href="/galerie">Galerie</Link>
          <Link href="/atelier">Notre atelier</Link>
          <Link href="/zone-intervention">Zone d’intervention</Link>
          <Link href="/questions-frequentes">Questions fréquentes</Link>
          <Link href="/contact">À propos & contact</Link>
        </div>
        <div className="footer-column">
          <span className="eyebrow">Nous joindre</span>
          <a href="tel:+33611896762">+33 6 11 89 67 62</a>
          <a href="mailto:contact@atelierzadar.fr">contact@atelierzadar.fr</a>
          <span>24 rue Germain Planque</span>
          <span>93600 Aulnay-sous-Bois, France</span>
        </div>
        <div className="footer-cta">
          <span className="eyebrow">Une idée en tête ?</span>
          <p>Faisons le point sur votre projet.</p>
          <Link href="/contact#demande-de-devis" className="text-link">
            Demander un devis <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Atelier ZADAR</span>
        <div>
          <Link href="/mentions-legales">Mentions légales</Link>
          <Link href="/confidentialite">Confidentialité</Link>
        </div>
        <span className="footer-location">Aulnay-sous-Bois · France</span>
      </div>
    </footer>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <section className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

export function ContactBand({
  eyebrow = "Votre projet commence ici",
  title = "Donnons forme à votre projet.",
  body = "Un premier échange permet de préciser le lieu, les usages et les travaux envisagés.",
}: {
  eyebrow?: string;
  title?: string;
  body?: string;
}) {
  return (
    <section className="contact-band">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <Link className="button button-light" href="/contact#demande-de-devis">
        Parlons de votre projet <span aria-hidden="true">↗</span>
      </Link>
    </section>
  );
}

"use client";

import { useState } from "react";

export default function MapDisclosure() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="map-disclosure">
      <button
        className="text-link map-toggle"
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? "Masquer la carte" : "Afficher la carte"}
        <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
      </button>
      {isOpen && (
        <iframe
          title="Carte — 24 rue Germain Planque, Aulnay-sous-Bois"
          src="https://maps.google.com/maps?q=24%20rue%20Germain%20Planque%2C%20Aulnay-sous-Bois%2C%20France&output=embed"
          width="600"
          height="360"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      )}
    </div>
  );
}

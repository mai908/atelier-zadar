"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

type ContactResponse = { message?: string };

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload: Record<string, FormDataEntryValue | boolean> = Object.fromEntries(
      formData.entries(),
    );
    payload.privacyConsent = formData.has("privacyConsent");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ContactResponse;

      if (!response.ok) {
        setStatus("error");
        setMessage(
          result.message ??
            "Votre demande n’a pas pu être transmise. Vous pouvez nous joindre par téléphone ou par e-mail.",
        );
        return;
      }

      form.reset();
      setStatus("sent");
      setMessage("Votre demande a bien été transmise à l’Atelier ZADAR.");
    } catch {
      setStatus("error");
      setMessage(
        "La connexion a échoué. Votre demande n’a pas été envoyée ; contactez-nous par téléphone ou par e-mail.",
      );
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div className="form-grid">
        <label>
          <span>Nom et prénom <i>*</i></span>
          <input name="fullName" autoComplete="name" required maxLength={120} />
        </label>
        <label>
          <span>Téléphone <i>*</i></span>
          <input name="phone" type="tel" autoComplete="tel" required maxLength={40} />
        </label>
        <label>
          <span>Adresse e-mail <i>*</i></span>
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          <span>Localisation du projet <i>*</i></span>
          <input
            name="location"
            placeholder="Ville ou code postal"
            autoComplete="address-level2"
            required
            maxLength={120}
          />
        </label>
        <label>
          <span>Nature des travaux <i>*</i></span>
          <select name="workType" required defaultValue="">
            <option value="" disabled>
              Choisir une rubrique
            </option>
            <option>Menuiserie sur mesure</option>
            <option>Agencement intérieur</option>
            <option>Mobilier personnalisé</option>
            <option>Rénovation intérieure</option>
            <option>Construction et aménagement</option>
            <option>Autre demande</option>
          </select>
        </label>
        <label>
          <span>Budget indicatif <small>(facultatif)</small></span>
          <select name="budget" defaultValue="">
            <option value="">Je préfère en discuter</option>
            <option>Moins de 5 000 €</option>
            <option>5 000 € – 15 000 €</option>
            <option>15 000 € – 30 000 €</option>
            <option>Plus de 30 000 €</option>
          </select>
        </label>
        <label className="form-field-wide">
          <span>Description du projet <i>*</i></span>
          <textarea
            name="description"
            rows={5}
            required
            maxLength={4000}
            placeholder="Décrivez le lieu, vos besoins et les travaux envisagés."
          />
        </label>
      </div>

      <label className="honeypot" aria-hidden="true">
        Ne pas remplir
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="privacy-consent">
        <input name="privacyConsent" type="checkbox" required />
        <span>
          J’accepte que les informations saisies soient utilisées pour répondre à ma demande.
          Consultez notre <Link href="/confidentialite">politique de confidentialité</Link>.
        </span>
      </label>
      <div className="form-submit-row">
        <button className="button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}
          {status !== "sending" && <span aria-hidden="true">↗</span>}
        </button>
        <span className="form-required">* Champs obligatoires</span>
      </div>
      {message && (
        <p
          className={`form-status ${status === "sent" ? "is-success" : "is-error"}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}
    </form>
  );
}

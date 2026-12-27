"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { budgets, checkContact, limits, workTypes, type ContactErrors } from "@/lib/contact-fields.mjs";

type ContactResponse = { message?: string; reference?: string; errors?: ContactErrors };

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ContactErrors>({});
  const opened = useRef(0);

  useEffect(() => {
    opened.current = performance.now();
  }, []);

  function refuse(form: HTMLFormElement, refused: ContactErrors, text: string) {
    setErrors(refused);
    setStatus("error");
    setMessage(text);
    const [first] = Object.keys(refused);
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      ...Object.fromEntries(formData.entries()),
      privacyConsent: formData.has("privacyConsent"),
      elapsed: Math.round(performance.now() - opened.current),
    };
    const { errors: found } = checkContact(payload);
    if (Object.keys(found).length) {
      refuse(form, found, "Merci de vérifier les champs signalés.");
      return;
    }

    setErrors({});
    setMessage("");
    setStatus("sending");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ContactResponse;
      if (!response.ok || !result.reference) {
        refuse(form, result.errors ?? {}, result.message ?? "Votre demande n’a pas pu être envoyée.");
        return;
      }
      form.reset();
      setStatus("sent");
      setMessage(
        `Merci, votre demande a bien été transmise à l’Atelier ZADAR. Nous allons l’étudier et revenir vers vous par téléphone ou par e-mail. Référence : ${result.reference}.`,
      );
    } catch {
      refuse(
        form,
        {},
        "La connexion a été interrompue et nous ne pouvons pas confirmer l’envoi. Vérifiez votre connexion, puis réessayez, ou appelez-nous au 06 11 89 67 62.",
      );
    }
  }

  const field = (name: keyof ContactErrors) => ({
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `erreur-${name}` : undefined,
  });
  const problem = (name: keyof ContactErrors): ReactNode =>
    errors[name] && (
      <span className="form-error" id={`erreur-${name}`}>
        {errors[name]}
      </span>
    );

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="form-grid">
        <label>
          <span>Nom et prénom <i>*</i></span>
          <input {...field("fullName")} autoComplete="name" required maxLength={limits.fullName} />
          {problem("fullName")}
        </label>
        <label>
          <span>Téléphone <i>*</i></span>
          <input {...field("phone")} type="tel" autoComplete="tel" required maxLength={limits.phone} />
          {problem("phone")}
        </label>
        <label>
          <span>Adresse e-mail <i>*</i></span>
          <input {...field("email")} type="email" autoComplete="email" required maxLength={limits.email} />
          {problem("email")}
        </label>
        <label>
          <span>Localisation du projet <i>*</i></span>
          <input
            {...field("location")}
            placeholder="Ville ou code postal"
            autoComplete="address-level2"
            required
            maxLength={limits.location}
          />
          {problem("location")}
        </label>
        <label>
          <span>Nature des travaux <i>*</i></span>
          <select {...field("workType")} required defaultValue="">
            <option value="" disabled>
              Choisir une rubrique
            </option>
            {workTypes.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          {problem("workType")}
        </label>
        <label>
          <span>Budget indicatif <small>(facultatif)</small></span>
          <select {...field("budget")} defaultValue="">
            <option value="">Je préfère en discuter</option>
            {budgets.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
          {problem("budget")}
        </label>
        <label className="form-field-wide">
          <span>Description du projet <i>*</i></span>
          <textarea
            {...field("description")}
            rows={5}
            required
            maxLength={limits.description}
            placeholder="Décrivez le lieu, vos besoins et les travaux envisagés."
          />
          {problem("description")}
        </label>
      </div>

      <label className="honeypot" aria-hidden="true">
        Ne pas remplir
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>

      <label className="privacy-consent">
        <input {...field("privacyConsent")} type="checkbox" required />
        <span>
          J’accepte que les informations saisies soient utilisées pour répondre à ma demande.
          Consultez notre <Link href="/confidentialite">politique de confidentialité</Link>.
        </span>
      </label>
      {problem("privacyConsent")}
      <div className="form-submit-row">
        <button className="button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}
          {status !== "sending" && <span aria-hidden="true">↗</span>}
        </button>
        <span className="form-required">* Champs obligatoires</span>
      </div>
      {message && (
        <p
          className={`form-status ${status === "error" ? "is-error" : "is-success"}`}
          role="status"
          aria-live="polite"
        >
          {message}
        </p>
      )}
    </form>
  );
}

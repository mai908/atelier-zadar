type ContactPayload = {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  workType: string;
  description: string;
  budget: string;
  privacyConsent: boolean;
  website: string;
};

const fieldLimits = {
  fullName: 120,
  phone: 40,
  email: 254,
  location: 120,
  workType: 100,
  description: 4000,
} as const;

function isContactPayload(value: unknown): value is ContactPayload {
  if (!value || typeof value !== "object") return false;
  const payload = value as Record<string, unknown>;
  return (
    Object.entries(fieldLimits).every(
      ([field, limit]) =>
        typeof payload[field] === "string" &&
        (payload[field] as string).trim().length > 0 &&
        (payload[field] as string).length <= limit,
    ) &&
    typeof payload.budget === "string" &&
    payload.budget.length <= 80 &&
    typeof payload.privacyConsent === "boolean" &&
    typeof payload.website === "string"
  );
}

function invalidRequest(message: string, status = 400) {
  return Response.json({ message }, { status });
}

export async function POST(request: Request) {
  const rawBody = await request.text();
  if (rawBody.length > 12_000) {
    return invalidRequest("Le formulaire dépasse la taille autorisée.");
  }

  let submitted: unknown;
  try {
    submitted = JSON.parse(rawBody);
  } catch {
    return invalidRequest("Le contenu du formulaire est invalide.");
  }

  if (!isContactPayload(submitted)) {
    return invalidRequest("Merci de vérifier les champs obligatoires du formulaire.");
  }
  if (submitted.website.trim()) {
    return invalidRequest("La demande n’a pas été acceptée.");
  }
  if (!submitted.privacyConsent) {
    return invalidRequest("L’accord de traitement des informations est obligatoire.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(submitted.email)) {
    return invalidRequest("L’adresse e-mail n’est pas valide.");
  }

  const webhookUrl = process.env.ZADAR_CONTACT_WEBHOOK_URL;
  if (!webhookUrl) {
    return Response.json(
      {
        message:
          "Le formulaire n’est pas configuré : votre demande n’a pas été envoyée. Contactez-nous par téléphone ou par e-mail.",
      },
      { status: 503 },
    );
  }

  let target: URL;
  try {
    target = new URL(webhookUrl);
  } catch {
    return Response.json(
      { message: "Le canal de réception du formulaire est mal configuré." },
      { status: 503 },
    );
  }
  if (target.protocol !== "https:" && target.hostname !== "localhost" && target.hostname !== "127.0.0.1") {
    return Response.json(
      { message: "Le canal de réception doit utiliser une connexion sécurisée." },
      { status: 503 },
    );
  }

  const token = process.env.ZADAR_CONTACT_WEBHOOK_TOKEN;
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const response = await fetch(target, {
      method: "POST",
      headers,
      body: JSON.stringify({
        fullName: submitted.fullName.trim(),
        phone: submitted.phone.trim(),
        email: submitted.email.trim(),
        location: submitted.location.trim(),
        workType: submitted.workType.trim(),
        description: submitted.description.trim(),
        budget: submitted.budget.trim(),
        privacyConsent: submitted.privacyConsent,
        submittedAt: new Date().toISOString(),
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(12_000),
    });

    if (!response.ok) {
      console.error("ZADAR contact webhook rejected a request", response.status);
      return Response.json(
        {
          message:
            "Le service de réception n’a pas accepté votre demande. Contactez-nous directement par téléphone ou par e-mail.",
        },
        { status: 502 },
      );
    }
  } catch (error) {
    console.error("ZADAR contact webhook request failed", error);
    return Response.json(
      {
        message:
          "Le service de réception est momentanément indisponible. Votre demande n’a pas été transmise.",
      },
      { status: 502 },
    );
  }

  return Response.json({ message: "Votre demande a bien été transmise." });
}

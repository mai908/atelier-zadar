export const companyAddress = /^[a-z0-9._+-]+@atelierzadar\.fr$/i;

export const smtpReady = (env) =>
  Boolean(env.ZADAR_SMTP_HOST && env.ZADAR_SMTP_PASSWORD && companyAddress.test(env.ZADAR_SMTP_USER ?? ""));

/** Serveur d'envoi commun au formulaire et au rapport quotidien, toujours chiffré. */
export function smtpTransport(env) {
  const port = Number(env.ZADAR_SMTP_PORT ?? 465);
  return {
    host: env.ZADAR_SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: env.ZADAR_SMTP_USER, pass: env.ZADAR_SMTP_PASSWORD },
    connectionTimeout: 15_000,
    socketTimeout: 20_000,
  };
}

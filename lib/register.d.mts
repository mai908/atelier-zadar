import type { ContactRequest } from "./contact-fields.mjs";
type Env = Record<string, string | undefined>;
export function registerReady(env?: Env): boolean;
export function registerContact(
  request: ContactRequest,
  reference: string,
  delivered: boolean,
  options?: { env?: Env; fetcher?: typeof fetch; now?: Date },
): Promise<{ status: string; lead: string }>;

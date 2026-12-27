import type { ContactRequest } from "./contact-fields.mjs";
type Env = Record<string, string | undefined>;
export function contactReady(env?: Env): boolean;
export function contactReference(now?: Date): string;
export function contactMail(request: ContactRequest, reference: string, env?: Env): Record<string, unknown>;
export function deliverContact(request: ContactRequest, reference: string, env?: Env): Promise<void>;
export const requestTab: string;
export const requestColumns: string[];
export function registerReady(env?: Env): boolean;
export function registerContact(
  request: ContactRequest,
  reference: string,
  delivered: boolean,
  options?: { env?: Env; fetcher?: typeof fetch; now?: Date },
): Promise<void>;
export function tooManyRequests(ip: string, now?: number, limits?: { perVisitor?: number; total?: number }): boolean;

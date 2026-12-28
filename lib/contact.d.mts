import type { ContactRequest } from "./contact-fields.mjs";
type Env = Record<string, string | undefined>;
export function contactReady(env?: Env): boolean;
export function contactReference(now?: Date): string;
export function contactMail(request: ContactRequest, reference: string, env?: Env): Record<string, unknown>;
export function deliverContact(request: ContactRequest, reference: string, env?: Env): Promise<void>;
export function tooManyRequests(ip: string, now?: number, limits?: { perVisitor?: number; total?: number }): boolean;

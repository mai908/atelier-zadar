export type ContactRequest = Record<
  "fullName" | "phone" | "email" | "location" | "workType" | "description" | "budget",
  string
>;
export type ContactErrors = Partial<Record<keyof ContactRequest | "privacyConsent", string>>;
export const workTypes: string[];
export const budgets: string[];
export const limits: Record<"fullName" | "phone" | "email" | "location" | "description", number>;
export function checkContact(payload: unknown): { request: ContactRequest; errors: ContactErrors };

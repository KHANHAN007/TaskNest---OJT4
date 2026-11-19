export type RequestDraft = {
  title: string;
  description: string;
  skills: string;
  minimum: string;
  maximum: string;
  delivery: string;
  reference: string;
};
const fields: (keyof RequestDraft)[] = [
  'title',
  'description',
  'skills',
  'minimum',
  'maximum',
  'delivery',
  'reference',
];
const key = (user: string) => `tasknest:project-request-draft:${user}`;
export function readRequestDraft(user: string): RequestDraft | null {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(key(user)) ?? 'null',
    );
    if (
      !value ||
      typeof value !== 'object' ||
      !fields.every(
        (field) =>
          typeof (value as Record<string, unknown>)[field] === 'string',
      )
    )
      return null;
    return Object.fromEntries(
      fields.map((field) => [field, (value as RequestDraft)[field]]),
    ) as RequestDraft;
  } catch {
    return null;
  }
}
export function saveRequestDraft(user: string, draft: RequestDraft) {
  localStorage.setItem(key(user), JSON.stringify(draft));
}
export function clearRequestDraft(user: string) {
  localStorage.removeItem(key(user));
}

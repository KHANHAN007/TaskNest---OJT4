import {
  requestDraftStorageKey,
  writeStoredDraft,
  removeStoredDraft,
} from './draftStorage';
export type RequestDraft = {
  title: string;
  description: string;
  skills: string;
  minimum: string;
  maximum: string;
  delivery: string;
  reference: string;
  image?: string;
};
const fields: (keyof Omit<RequestDraft, 'image'>)[] = [
  'title',
  'description',
  'skills',
  'minimum',
  'maximum',
  'delivery',
  'reference',
];
const key = requestDraftStorageKey;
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
    const draft = Object.fromEntries(fields.map(field => [field, (value as RequestDraft)[field]])) as RequestDraft;
    const image = (value as RequestDraft).image;
    if (typeof image === 'string' && image.length <= 1398104) draft.image = image;
    return draft;
  } catch {
    return null;
  }
}
export function saveRequestDraft(user: string, draft: RequestDraft) {
  writeStoredDraft(key(user), draft);
}
export function clearRequestDraft(user: string) {
  removeStoredDraft(key(user));
}

import type { RegisterHandler } from '../model/register.types';

// UI example only: no request, account, email, token or browser storage.
export const previewRegistration: RegisterHandler = async () => ({ kind: 'preview' });

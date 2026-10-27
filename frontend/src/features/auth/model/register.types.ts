export type RegisterValues = { fullName: string; email: string; password: string; confirmPassword: string };
export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;
// Preview never represents an account or an email created by the server.
export type RegisterOutcome = { kind: 'preview' } | { kind: 'registered'; emailDelivery: 'QUEUED' };
export type RegisterHandler = (values: RegisterValues) => Promise<RegisterOutcome>;

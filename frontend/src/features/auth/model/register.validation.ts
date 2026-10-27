import type { RegisterErrors, RegisterValues } from './register.types';

export function normalizeRegistration(values: RegisterValues): RegisterValues {
  return { ...values, fullName: values.fullName.trim(), email: values.email.trim().toLowerCase() };
}

export function validateRegistration(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};
  const { fullName, email } = normalizeRegistration(values);
  const nameLength = Array.from(fullName).length;
  if (nameLength < 2 || nameLength > 100) errors.fullName = 'Họ và tên cần có từ 2 đến 100 ký tự.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Vui lòng nhập địa chỉ email hợp lệ.';
  if (Array.from(values.password).length < 8) errors.password = 'Mật khẩu cần có ít nhất 8 ký tự.';
  if (!values.confirmPassword) errors.confirmPassword = 'Vui lòng nhập lại mật khẩu.';
  else if (values.password !== values.confirmPassword) errors.confirmPassword = 'Mật khẩu xác nhận chưa khớp.';
  return errors;
}

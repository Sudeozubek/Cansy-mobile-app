import { isPasswordStrongEnoughForRegister } from '@cansy/domain';
import { loginBodySchema, registerBodySchema } from '@cansy/validation';
import { ApiClientError } from '@/lib/api-request';

type AuthMode = 'login' | 'register';

interface RegisterFields {
  firstName: string;
  lastName: string;
}

function firstZodFieldError(details: Record<string, string[] | undefined>): string | null {
  for (const messages of Object.values(details)) {
    const message = messages?.[0];
    if (message) return message;
  }
  return null;
}

export function validateAuthForm(
  mode: AuthMode,
  email: string,
  password: string,
  registerFields?: RegisterFields,
): string | null {
  const result =
    mode === 'login'
      ? loginBodySchema.safeParse({ email: email.trim(), password })
      : registerBodySchema.safeParse({
          email: email.trim(),
          password,
          firstName: registerFields?.firstName.trim() ?? '',
          lastName: registerFields?.lastName.trim() ?? '',
        });

  if (!result.success) {
    const fieldError = firstZodFieldError(result.error.flatten().fieldErrors);
    if (fieldError) return fieldError;
  }

  if (mode === 'register' && !isPasswordStrongEnoughForRegister(password)) {
    return 'Daha güçlü bir şifre seç. Büyük/küçük harf, rakam ve en az 8 karakter kullan.';
  }

  return null;
}

export function resolveAuthErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiClientError) {
    const detailMessage = error.body.error.details
      ? firstZodFieldError(error.body.error.details)
      : null;
    if (detailMessage) return detailMessage;
    if (error.message) return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

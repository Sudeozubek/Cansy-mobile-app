import { z } from 'zod';
import {
  SUPPORTED_CURRENCIES,
  THEME_PREFERENCES,
} from '@cansy/shared-types';

export const emailSchema = z
  .string()
  .trim()
  .email('Geçerli bir e-posta adresi gir.')
  .max(255);

export const passwordSchema = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalı.')
  .max(128, 'Şifre en fazla 128 karakter olabilir.');

export const displayNameSchema = z
  .string()
  .trim()
  .min(1, 'İsim boş olamaz.')
  .max(100)
  .optional();

export const registerBodySchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  displayName: displayNameSchema,
});

export const loginBodySchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Şifre gerekli.'),
});

export const refreshBodySchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token gerekli.'),
});

export const updateMeBodySchema = z
  .object({
    displayName: displayNameSchema,
    preferredCurrency: z.enum(SUPPORTED_CURRENCIES).optional(),
    timezone: z.string().min(1).max(64).optional(),
    themePreference: z.enum(THEME_PREFERENCES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Güncellenecek en az bir alan gerekli.',
  });

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type RefreshBody = z.infer<typeof refreshBodySchema>;
export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;

import { z } from 'zod';
import {
  SUPPORTED_CURRENCIES,
  THEME_PREFERENCES,
} from '@cansy/shared-types';
import { PERSON_NAME_PATTERN } from './person-name.js';

function personNameSchema(label: 'Ad' | 'Soyad') {
  return z
    .string()
    .trim()
    .min(1, `${label} gerekli.`)
    .max(50, `${label} en fazla 50 karakter olabilir.`)
    .regex(PERSON_NAME_PATTERN, `${label} yalnızca harf içerebilir.`);
}

export const emailSchema = z
  .string()
  .trim()
  .email('Geçerli bir e-posta adresi gir.')
  .max(255);

export const passwordSchema = z
  .string()
  .min(8, 'Şifre en az 8 karakter olmalı.')
  .max(128, 'Şifre en fazla 128 karakter olabilir.');

export const firstNameSchema = personNameSchema('Ad');

export const lastNameSchema = personNameSchema('Soyad');

export const registerBodySchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  firstName: firstNameSchema,
  lastName: lastNameSchema,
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
    firstName: firstNameSchema.optional(),
    lastName: lastNameSchema.optional(),
    preferredCurrency: z.enum(SUPPORTED_CURRENCIES).optional(),
    timezone: z.string().min(1).max(64).optional(),
    themePreference: z.enum(THEME_PREFERENCES).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Güncellenecek en az bir alan gerekli.',
  });

export const deleteMeBodySchema = z.object({
  password: z.string().min(1, 'Şifre gerekli.'),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type RefreshBody = z.infer<typeof refreshBodySchema>;
export type UpdateMeBody = z.infer<typeof updateMeBodySchema>;
export type DeleteMeBody = z.infer<typeof deleteMeBodySchema>;

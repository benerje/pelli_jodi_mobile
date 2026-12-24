import { z } from 'zod';

const mobile = /^[6-9]\d{9}$/;

export const identifierField = z
  .string()
  .trim()
  .min(1, 'Enter your email or mobile number')
  .max(254, 'Email or mobile number is too long')
  .refine(
    (value) => {
      if (value.includes('@')) return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value);
      return mobile.test(value.replace(/[\s-]/g, '').replace(/^\+91/, '').replace(/^91(?=\d{10}$)/, ''));
    },
    { message: 'Enter a valid email or 10-digit mobile number' }
  );

export const passwordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long');

export const loginSchema = z.object({
  identifier: identifierField,
  password: z.string().min(1, 'Enter your password').max(128),
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registrationSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(60, 'Name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .max(254, 'Email address is too long')
    .refine((value) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value), 'Enter a valid email address'),
  mobileNumber: z
    .string()
    .trim()
    .refine(
      (value) => value === '' || mobile.test(value.replace(/[\s-]/g, '').replace(/^\+91/, '').replace(/^91(?=\d{10}$)/, '')),
      'Enter a valid 10-digit mobile number'
    ),
  password: passwordField,
  gender: z.enum(['male', 'female'], { message: 'Select a gender' }),
  profileFor: z.enum(['self', 'son', 'daughter', 'sibling', 'relative'], { message: 'Select who this profile is for' }),
});
export type RegistrationFormValues = z.infer<typeof registrationSchema>;

export const resetPasswordSchema = z.object({
  identifier: identifierField,
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit reset code'),
  newPassword: passwordField,
});
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

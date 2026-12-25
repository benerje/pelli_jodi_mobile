import { z } from 'zod';

/** Shared normalizers matching the backend validators so users get inline errors before a request. */
export function phoneDigits(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return digits;
}

export function isValidIndianMobile(value: string): boolean {
  return /^[6-9]\d{9}$/.test(phoneDigits(value));
}

export function isValidPhoneNumber(value: string): boolean {
  if (!value.trim()) return true;
  const digits = phoneDigits(value);
  return digits.length >= 10 && digits.length <= 15;
}

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/;

export function normalizeUrl(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function isValidUrl(value: string): boolean {
  if (!value.trim()) return true;
  return /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(normalizeUrl(value));
}

export const partnerIdentifierField = z
  .string()
  .trim()
  .min(3, 'Enter your registered email or mobile number')
  .max(254, 'Email or mobile number is too long')
  .refine(
    (value) => (value.includes('@') ? emailPattern.test(value) : isValidIndianMobile(value)),
    'Enter a valid email or 10-digit mobile number'
  );

export const partnerPasswordField = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password is too long');

export const partnerLoginSchema = z.object({
  identifier: partnerIdentifierField,
  password: z.string().min(1, 'Enter your password').max(128),
  rememberMe: z.boolean(),
});
export type PartnerLoginFormValues = z.infer<typeof partnerLoginSchema>;

export const PARTNER_BUSINESS_TYPE_VALUES = [
  'marriage_bureau',
  'matrimony_broker',
  'matchmaking_agency',
  'independent_matchmaker',
] as const;

export const partnerRegisterSchema = z
  .object({
    businessName: z.string().trim().min(2, 'Enter your business name').max(160, 'Business name is too long'),
    ownerName: z.string().trim().min(2, 'Enter the owner name').max(120, 'Owner name is too long'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter your email address')
      .max(254, 'Email address is too long')
      .refine((value) => emailPattern.test(value), 'Enter a valid email address'),
    mobile: z
      .string()
      .trim()
      .min(1, 'Enter your mobile number')
      .refine(isValidIndianMobile, 'Enter a valid 10-digit Indian mobile number'),
    password: partnerPasswordField,
    confirmPassword: z.string().min(1, 'Re-enter your password'),
    businessLocation: z.string().trim().max(160, 'Location is too long'),
    businessType: z.enum(PARTNER_BUSINESS_TYPE_VALUES, { message: 'Select your business type' }),
    termsAccepted: z.boolean().refine((value) => value, {
      message: 'You must accept the Terms of Service and Privacy Policy.',
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });
export type PartnerRegisterFormValues = z.infer<typeof partnerRegisterSchema>;

export const partnerBusinessSchema = z.object({
  businessName: z.string().trim().min(2, 'Enter your business name').max(160, 'Business name is too long'),
  ownerName: z.string().trim().max(120, 'Owner name is too long'),
  businessType: z.enum(PARTNER_BUSINESS_TYPE_VALUES, { message: 'Select your business type' }),
  businessLocation: z.string().trim().max(160, 'Location is too long'),
  businessAddress: z.string().trim().max(300, 'Address is too long'),
  businessDescription: z.string().trim().max(2000, 'Keep the description under 2,000 characters'),
  contactEmail: z
    .string()
    .trim()
    .max(254, 'Email address is too long')
    .refine((value) => !value || emailPattern.test(value), 'Enter a valid contact email address'),
  contactPhone: z.string().trim().refine(isValidPhoneNumber, 'Enter a valid phone number (10–15 digits)'),
  whatsappNumber: z.string().trim().refine(isValidPhoneNumber, 'Enter a valid phone number (10–15 digits)'),
  website: z
    .string()
    .trim()
    .max(300, 'Website URL is too long')
    .refine(isValidUrl, 'Enter a valid website URL'),
});
export type PartnerBusinessFormValues = z.infer<typeof partnerBusinessSchema>;

export const partnerSettingsSchema = z.object({
  ownerName: z.string().trim().max(120, 'Owner name is too long'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .max(254, 'Email address is too long')
    .refine((value) => emailPattern.test(value), 'Enter a valid email address'),
  mobile: z
    .string()
    .trim()
    .min(1, 'Enter your mobile number')
    .refine(isValidIndianMobile, 'Enter a valid 10-digit Indian mobile number'),
});
export type PartnerSettingsFormValues = z.infer<typeof partnerSettingsSchema>;

export const partnerChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password').max(128),
    newPassword: partnerPasswordField,
    confirmPassword: z.string().min(1, 'Re-enter the new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });
export type PartnerChangePasswordFormValues = z.infer<typeof partnerChangePasswordSchema>;

export const partnerForgotPasswordSchema = z
  .object({
    identifier: partnerIdentifierField,
    code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit reset code'),
    newPassword: partnerPasswordField,
    confirmPassword: z.string().min(1, 'Re-enter the new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });
export type PartnerForgotPasswordFormValues = z.infer<typeof partnerForgotPasswordSchema>;

import { z } from 'zod';

const indianMobile = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const loginSchema = z.object({
  mobileNumber: indianMobile,
});
export type LoginFormValues = z.infer<typeof loginSchema>;

export const registrationSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(60, 'Name is too long'),
  mobileNumber: indianMobile,
  gender: z.enum(['male', 'female'], { message: 'Select a gender' }),
  profileFor: z.enum(['self', 'son', 'daughter', 'sibling', 'relative'], { message: 'Select who this profile is for' }),
});
export type RegistrationFormValues = z.infer<typeof registrationSchema>;

export const otpSchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});
export type OtpFormValues = z.infer<typeof otpSchema>;

import { z } from 'zod';

function requiredText(label: string, maxLength: number) {
  return z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(maxLength, `${label} is too long`);
}

export const editProfileSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(60, 'Full name is too long'),
  dateOfBirth: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD, for example 1998-04-16'),
  gender: requiredText('Gender', 30),
  height: requiredText('Height', 30),
  location: requiredText('Location', 100),
  education: requiredText('Education', 120),
  occupation: requiredText('Occupation', 120),
  about: requiredText('About', 600),
  motherTongue: requiredText('Mother tongue', 60),
  religion: requiredText('Religion', 60),
  community: requiredText('Community', 80),
  maritalStatus: requiredText('Marital status', 60),
  annualIncome: requiredText('Annual income', 60),
});

export type EditProfileFormValues = z.infer<typeof editProfileSchema>;

/** Minimal fields the backend requires to create a profile for an already-authenticated user. */
export const profileSetupSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(60, 'Full name is too long'),
  gender: z.enum(['male', 'female'], { message: 'Select a gender' }),
  profileFor: z.enum(['self', 'son', 'daughter', 'sibling', 'relative'], { message: 'Select who this profile is for' }),
});

export type ProfileSetupFormValues = z.infer<typeof profileSetupSchema>;

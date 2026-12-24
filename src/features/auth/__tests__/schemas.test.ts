import { loginSchema, registrationSchema, resetPasswordSchema } from '../schemas';

describe('auth validation schemas', () => {
  it('accepts mobile numbers and email addresses as identifiers', () => {
    expect(loginSchema.safeParse({ identifier: '9876543210', password: 'secret123' }).success).toBe(true);
    expect(loginSchema.safeParse({ identifier: 'user@example.com', password: 'secret123' }).success).toBe(true);
    expect(loginSchema.safeParse({ identifier: '+91 98765-43210', password: 'secret123' }).success).toBe(true);
  });

  it.each(['12345', '1234567890', '98765432101', 'abcdefghij', '', 'user@', 'user@example'])(
    'rejects invalid identifier %s',
    (identifier) => {
      expect(loginSchema.safeParse({ identifier, password: 'secret123' }).success).toBe(false);
    }
  );

  it('requires a password to sign in', () => {
    expect(loginSchema.safeParse({ identifier: '9876543210', password: '' }).success).toBe(false);
  });

  it('requires name, email, password, gender and profile owner at registration', () => {
    const base = {
      fullName: 'Arjun Varma',
      email: 'arjun@example.com',
      mobileNumber: '9876543210',
      password: 'secret123',
      gender: 'male',
      profileFor: 'self',
    };
    expect(registrationSchema.safeParse(base).success).toBe(true);
    expect(registrationSchema.safeParse({ ...base, mobileNumber: '' }).success).toBe(true);

    expect(registrationSchema.safeParse({ ...base, fullName: 'Ar' }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...base, password: 'short' }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...base, gender: undefined }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...base, email: '' }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...base, email: 'not-an-email' }).success).toBe(false);
    expect(registrationSchema.safeParse({ ...base, mobileNumber: '12345' }).success).toBe(false);
  });

  it('requires a 6-digit reset code and a strong new password', () => {
    expect(resetPasswordSchema.safeParse({ identifier: 'user@example.com', code: '654321', newPassword: 'Newpass123!' }).success).toBe(true);
    expect(resetPasswordSchema.safeParse({ identifier: 'user@example.com', code: '12345', newPassword: 'Newpass123!' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ identifier: 'user@example.com', code: 'abcdef', newPassword: 'Newpass123!' }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ identifier: 'user@example.com', code: '654321', newPassword: 'short' }).success).toBe(false);
  });
});

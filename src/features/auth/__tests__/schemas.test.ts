import { loginSchema, otpSchema, registrationSchema } from '../schemas';

describe('auth validation schemas', () => {
  it('accepts valid Indian mobile numbers', () => {
    expect(loginSchema.safeParse({ mobileNumber: '9876543210' }).success).toBe(true);
  });

  it.each(['12345', '1234567890', '98765432101', 'abcdefghij', ''])('rejects invalid mobile number %s', (mobileNumber) => {
    expect(loginSchema.safeParse({ mobileNumber }).success).toBe(false);
  });

  it('requires a 6-digit OTP', () => {
    expect(otpSchema.safeParse({ code: '123456' }).success).toBe(true);
    expect(otpSchema.safeParse({ code: '12345' }).success).toBe(false);
    expect(otpSchema.safeParse({ code: 'abcdef' }).success).toBe(false);
  });

  it('requires name, gender and profile owner at registration', () => {
    const valid = registrationSchema.safeParse({
      fullName: 'Arjun Varma',
      mobileNumber: '9876543210',
      gender: 'male',
      profileFor: 'self',
    });
    expect(valid.success).toBe(true);

    expect(
      registrationSchema.safeParse({ fullName: 'Ar', mobileNumber: '9876543210', gender: 'male', profileFor: 'self' }).success
    ).toBe(false);
    expect(
      registrationSchema.safeParse({ fullName: 'Arjun Varma', mobileNumber: '9876543210', profileFor: 'self' }).success
    ).toBe(false);
  });
});

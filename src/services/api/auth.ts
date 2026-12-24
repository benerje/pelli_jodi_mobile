import { apiClient } from './client';
import { clearTokens, getRefreshToken, saveTokens } from '@/services/storage/tokenStorage';

export type AuthUser = { id: string; mobile_number: string | null; email: string | null };

export type AuthResult = {
  userId: string;
  isNewUser: boolean;
  profileComplete: boolean;
  profileId: string | null;
  user: AuthUser;
};

export type RegisterInput = { fullName: string; email: string; mobileNumber?: string; password: string };
export type LoginInput = { identifier: string; password: string };
export type PasswordResetRequest = { expiresIn: number; resendIn: number; message: string };

async function submitCredentials(path: '/auth/register/' | '/auth/login/', body: Record<string, unknown>): Promise<AuthResult> {
  const response = await apiClient.post(path, { ...body, platform: 'android' });
  const data = response.data.data;
  await saveTokens({ accessToken: data.access, refreshToken: data.refresh });
  return {
    userId: data.user.id,
    isNewUser: data.is_new_user,
    profileComplete: data.profile?.status === 'active',
    profileId: data.profile?.id ?? null,
    user: data.user,
  };
}

export function register(input: RegisterInput): Promise<AuthResult> {
  return submitCredentials('/auth/register/', {
    full_name: input.fullName,
    email: input.email,
    mobile_number: input.mobileNumber || undefined,
    password: input.password,
  });
}

export function login(input: LoginInput): Promise<AuthResult> {
  return submitCredentials('/auth/login/', { identifier: input.identifier, password: input.password });
}

export function forgotPassword(identifier: string): Promise<PasswordResetRequest> {
  return apiClient.post('/auth/forgot-password/', { identifier }).then((response) => ({
    expiresIn: response.data.data.expires_in,
    resendIn: response.data.data.resend_in,
    message: response.data.data.message,
  }));
}

export function resetPassword(identifier: string, code: string, newPassword: string): Promise<void> {
  return apiClient
    .post('/auth/reset-password/', { identifier, code, new_password: newPassword })
    .then(() => undefined);
}

export async function logout(): Promise<void> {
  const refreshToken = await getRefreshToken();
  if (refreshToken) {
    try {
      await apiClient.post('/auth/logout/', { refresh: refreshToken });
    } catch {
      // Local sign-out still proceeds if the server is unreachable or the token is already revoked.
    }
  }
  await clearTokens();
}

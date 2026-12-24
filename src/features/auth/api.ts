import { useMutation } from '@tanstack/react-query';

import { forgotPassword, login, register, resetPassword, type LoginInput, type RegisterInput } from '@/services/api/auth';

export function useLogin() {
  return useMutation({ mutationFn: login });
}

export function useRegister() {
  return useMutation({ mutationFn: register });
}

export function useForgotPassword() {
  return useMutation({ mutationFn: forgotPassword });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: ({ identifier, code, newPassword }: { identifier: string; code: string; newPassword: string }) =>
      resetPassword(identifier, code, newPassword),
  });
}

export type { LoginInput, RegisterInput };

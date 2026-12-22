import { useMutation } from '@tanstack/react-query';

import { requestOtp, verifyOtp } from '@/services/api/auth';

export function useRequestOtp() {
  return useMutation({ mutationFn: requestOtp });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: ({ mobileNumber, code }: { mobileNumber: string; code: string }) => verifyOtp(mobileNumber, code),
  });
}

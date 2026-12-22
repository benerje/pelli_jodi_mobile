/**
 * DEMO AUTHENTICATION — not real OTP verification.
 *
 * No SMS is sent and no server is contacted. The fixed demo code below signs the user in locally
 * so the full phone + OTP journey can be exercised before the accounts API exists.
 * Replace both functions with `apiClient` calls (and delete DEMO_OTP) when Django is available.
 */
export const DEMO_OTP = '123456';

const DEMO_DELAY_MS = 600;

function wait(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, DEMO_DELAY_MS));
}

export async function requestOtp(mobileNumber: string): Promise<{ mobileNumber: string }> {
  await wait();
  return { mobileNumber };
}

export async function verifyOtp(mobileNumber: string, code: string): Promise<{ mobileNumber: string }> {
  await wait();

  if (code !== DEMO_OTP) {
    throw new Error('Incorrect code. Please check and try again.');
  }

  return { mobileNumber };
}

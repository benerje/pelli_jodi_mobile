import { router } from 'expo-router';
import { userEvent, waitFor } from '@testing-library/react-native';

import { useSessionStore } from '@/store/sessionStore';
import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { DEMO_OTP } from '@/services/api/auth';
import { OtpScreen } from '../screens/OtpScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ phone: '9876543210' }),
}));

describe('OtpScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSessionStore.setState({ status: 'none', mobileNumber: null });
  });

  it('masks the mobile number and offers a resend countdown', async () => {
    const { getByText, getByRole } = await renderWithProviders(<OtpScreen />);

    expect(getByText(/3210/)).toBeOnTheScreen();
    expect(getByRole('button', { name: /Resend code in/ })).toBeDisabled();
    expect(getByRole('button', { name: 'Change mobile number' })).toBeOnTheScreen();
  });

  it('signs in with the demo code and enters the app', async () => {
    const { getByLabelText } = await renderWithProviders(<OtpScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Verification code'), DEMO_OTP);

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/(tabs)'), { timeout: 3000 });
    expect(useSessionStore.getState().status).toBe('preview');
    expect(useSessionStore.getState().mobileNumber).toBe('9876543210');
  });

  it('shows an error for an incorrect code and does not sign in', async () => {
    const { getByLabelText, findByText } = await renderWithProviders(<OtpScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Verification code'), '111111');

    expect(await findByText('Incorrect code. Please check and try again.', {}, { timeout: 3000 })).toBeOnTheScreen();
    expect(router.replace).not.toHaveBeenCalled();
    expect(useSessionStore.getState().status).toBe('none');
  });
});

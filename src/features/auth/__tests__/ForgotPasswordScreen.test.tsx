import { router } from 'expo-router';
import { userEvent, waitFor } from '@testing-library/react-native';

import { forgotPassword, resetPassword } from '@/services/api/auth';
import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { ForgotPasswordScreen } from '../screens/ForgotPasswordScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('@/services/api/auth', () => ({
  forgotPassword: jest.fn().mockResolvedValue({
    message: 'If an account exists for that email or phone, a reset code has been sent.',
    expiresIn: 600,
    resendIn: 60,
  }),
  resetPassword: jest.fn().mockResolvedValue(undefined),
  login: jest.fn(),
  register: jest.fn(),
  logout: jest.fn(),
}));

describe('ForgotPasswordScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('requests a reset code and then resets the password', async () => {
    const { getByLabelText, getByRole, findByText } = await renderWithProviders(<ForgotPasswordScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Email or mobile number'), 'user@example.com');
    await user.press(getByRole('button', { name: 'Send reset code' }));

    await waitFor(() => expect(forgotPassword).toHaveBeenCalledWith('user@example.com', expect.anything()));
    expect(await findByText(/reset code has been sent/i)).toBeOnTheScreen();

    await user.type(getByLabelText('Reset code'), '654321');
    await user.type(getByLabelText('New password'), 'Newpass123!');
    await user.press(getByRole('button', { name: 'Reset password' }));

    await waitFor(() =>
      expect(resetPassword).toHaveBeenCalledWith('user@example.com', '654321', 'Newpass123!')
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/login'));
  });
});

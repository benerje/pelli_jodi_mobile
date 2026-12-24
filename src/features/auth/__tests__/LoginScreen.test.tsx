import { router } from 'expo-router';
import { userEvent, waitFor } from '@testing-library/react-native';

import { login } from '@/services/api/auth';
import { useSessionStore } from '@/store/sessionStore';
import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { LoginScreen } from '../screens/LoginScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('@/services/api/auth', () => ({
  login: jest.fn().mockResolvedValue({
    userId: 'user-1',
    isNewUser: false,
    profileComplete: true,
    profileId: 'profile-1',
    user: { id: 'user-1', mobile_number: '9876543210', email: null },
  }),
  register: jest.fn(),
  forgotPassword: jest.fn(),
  resetPassword: jest.fn(),
  logout: jest.fn(),
}));

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSessionStore.setState({ status: 'none', mobileNumber: null, userId: null, profileComplete: false });
  });

  it('offers email or mobile sign-in with a password and a reset link', async () => {
    const { getByLabelText, getByRole } = await renderWithProviders(<LoginScreen />);

    expect(getByLabelText('Email or mobile number')).toBeOnTheScreen();
    expect(getByLabelText('Password')).toBeOnTheScreen();
    expect(getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(getByRole('button', { name: 'Forgot password?' })).toBeOnTheScreen();
  });

  it('rejects an invalid identifier without calling the backend', async () => {
    const { getByLabelText, getByRole, findByText } = await renderWithProviders(<LoginScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Email or mobile number'), '12345');
    await user.type(getByLabelText('Password'), 'whatever');
    await user.press(getByRole('button', { name: 'Sign in' }));

    expect(await findByText('Enter a valid email or 10-digit mobile number')).toBeOnTheScreen();
    expect(login).not.toHaveBeenCalled();
  });

  it('signs in and enters the app', async () => {
    const { getByLabelText, getByRole } = await renderWithProviders(<LoginScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Email or mobile number'), '9876543210');
    await user.type(getByLabelText('Password'), 'Testpass123!');
    await user.press(getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(login).toHaveBeenCalledWith({ identifier: '9876543210', password: 'Testpass123!' }, expect.anything()));
    expect(router.replace).toHaveBeenCalledWith('/(tabs)');
    expect(useSessionStore.getState().status).toBe('authenticated');
  });

  it('routes to profile creation when the account has no profile', async () => {
    jest.mocked(login).mockResolvedValueOnce({
      userId: 'user-1',
      isNewUser: false,
      profileComplete: false,
      profileId: null,
      user: { id: 'user-1', mobile_number: '9876543210', email: null },
    });
    const { getByLabelText, getByRole } = await renderWithProviders(<LoginScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Email or mobile number'), '9876543210');
    await user.type(getByLabelText('Password'), 'Testpass123!');
    await user.press(getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(router.replace).toHaveBeenCalledWith('/create-profile'));
  });
});

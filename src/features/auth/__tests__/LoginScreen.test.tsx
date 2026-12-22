import { router } from 'expo-router';
import { userEvent, waitFor } from '@testing-library/react-native';

import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { LoginScreen } from '../screens/LoginScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

describe('LoginScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('offers only mobile number and OTP sign-in, with no username or password', async () => {
    const { getByLabelText, getByRole, queryByLabelText } = await renderWithProviders(<LoginScreen />);

    expect(getByLabelText('Mobile number')).toBeOnTheScreen();
    expect(getByRole('button', { name: 'Continue with OTP' })).toBeOnTheScreen();
    expect(queryByLabelText('Password')).toBeNull();
    expect(queryByLabelText('Username')).toBeNull();
    expect(queryByLabelText('Email')).toBeNull();
  });

  it('rejects an invalid mobile number without navigating', async () => {
    const { getByLabelText, getByRole, findByText } = await renderWithProviders(<LoginScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Mobile number'), '12345');
    await user.press(getByRole('button', { name: 'Continue with OTP' }));

    expect(await findByText('Enter a valid 10-digit Indian mobile number')).toBeOnTheScreen();
    expect(router.push).not.toHaveBeenCalled();
  });

  it('proceeds to OTP verification with the entered mobile number', async () => {
    const { getByLabelText, getByRole } = await renderWithProviders(<LoginScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Mobile number'), '9876543210');
    await user.press(getByRole('button', { name: 'Continue with OTP' }));

    await waitFor(
      () => expect(router.push).toHaveBeenCalledWith({ pathname: '/otp', params: { phone: '9876543210' } }),
      { timeout: 3000 }
    );
  });
});

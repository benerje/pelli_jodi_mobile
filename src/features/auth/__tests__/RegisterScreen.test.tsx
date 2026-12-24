import { router } from 'expo-router';
import { userEvent, waitFor } from '@testing-library/react-native';

import { register } from '@/services/api/auth';
import { useSessionStore } from '@/store/sessionStore';
import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { RegisterScreen } from '../screens/RegisterScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('@/services/api/auth', () => ({
  register: jest.fn().mockResolvedValue({
    userId: 'user-1',
    isNewUser: true,
    profileComplete: false,
    profileId: null,
    user: { id: 'user-1', mobile_number: '9333333333', email: 'test2@example.com' },
  }),
  login: jest.fn(),
  forgotPassword: jest.fn(),
  resetPassword: jest.fn(),
  logout: jest.fn(),
}));

const mockCreateProfileMutate = jest.fn();
jest.mock('@/services/queries', () => ({
  useCreateMyProfile: () => ({ mutate: mockCreateProfileMutate }),
}));

describe('RegisterScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useSessionStore.setState({ status: 'none', mobileNumber: null, userId: null, profileComplete: false });
  });

  it('enters the profile tab immediately and creates the profile in the background', async () => {
    const { getByLabelText, getByText, getByRole } = await renderWithProviders(<RegisterScreen />);
    const user = userEvent.setup();

    await user.type(getByLabelText('Full name'), 'Test Account');
    await user.type(getByLabelText('Mobile number'), '9333333333');
    await user.type(getByLabelText('Email address'), 'test2@example.com');
    await user.type(getByLabelText('Password'), 'Testpass123');
    await user.press(getByText('Male'));
    await user.press(getByRole('button', { name: 'Create account' }));

    await waitFor(() =>
      expect(register).toHaveBeenCalledWith(
        { fullName: 'Test Account', email: 'test2@example.com', mobileNumber: '9333333333', password: 'Testpass123' },
        expect.anything()
      )
    );
    expect(router.replace).toHaveBeenCalledWith('/(tabs)');
    expect(mockCreateProfileMutate).toHaveBeenCalledWith({ fullName: 'Test Account', gender: 'male', profileFor: 'self' });
    expect(useSessionStore.getState().status).toBe('authenticated');
  });
});

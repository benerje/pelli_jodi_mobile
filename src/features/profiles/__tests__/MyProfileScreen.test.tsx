import { userEvent } from '@testing-library/react-native';
import { router } from 'expo-router';

import { renderWithProviders } from '@/test-utils/renderWithProviders';

import { useMyProfile } from '@/services/queries';
import { MyProfileScreen } from '../screens/MyProfileScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

jest.mock('@/services/queries', () => ({
  useMyProfile: jest.fn(),
}));

const mockedUseMyProfile = jest.mocked(useMyProfile);

function mockProfileQuery(overrides: Record<string, unknown>) {
  mockedUseMyProfile.mockReturnValue({
    data: undefined,
    error: null,
    isError: false,
    isLoading: false,
    refetch: jest.fn(),
    ...overrides,
  } as never);
}

describe('MyProfileScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('offers profile creation when the account has no profile yet', async () => {
    mockProfileQuery({ error: new Error('Profile has not been created yet.'), isError: true });
    const { getByRole } = await renderWithProviders(<MyProfileScreen />);
    const user = userEvent.setup();

    await user.press(getByRole('button', { name: 'Create your profile' }));

    expect(router.push).toHaveBeenCalledWith('/create-profile');
  });

  it('retries other failures instead of offering creation', async () => {
    const refetch = jest.fn();
    mockProfileQuery({ error: new Error('Network request failed'), isError: true, refetch });
    const { getByRole } = await renderWithProviders(<MyProfileScreen />);
    const user = userEvent.setup();

    await user.press(getByRole('button', { name: 'Retry' }));

    expect(refetch).toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
  });
});

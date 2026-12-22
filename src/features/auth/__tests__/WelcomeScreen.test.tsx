import { router } from 'expo-router';
import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '@/theme';

import { WelcomeScreen } from '../screens/WelcomeScreen';

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

describe('WelcomeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('shows the PelliJodi welcome copy and calls to action', async () => {
    await render(
      <ThemeProvider>
        <WelcomeScreen />
      </ThemeProvider>
    );

    expect(screen.getByText('Begin a meaningful union')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Create your profile' })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'I already have an account' })).toBeOnTheScreen();
  });

  it('navigates to registration from the primary action', async () => {
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <WelcomeScreen />
      </ThemeProvider>
    );

    await user.press(screen.getByRole('button', { name: 'Create your profile' }));

    expect(router.push).toHaveBeenCalledWith('/register');
  });

  it('navigates to login from the secondary action', async () => {
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <WelcomeScreen />
      </ThemeProvider>
    );

    await user.press(screen.getByRole('button', { name: 'I already have an account' }));

    expect(router.push).toHaveBeenCalledWith('/login');
  });
});

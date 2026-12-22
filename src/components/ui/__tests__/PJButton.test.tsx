import { render, screen, userEvent } from '@testing-library/react-native';

import { ThemeProvider } from '@/theme';

import { PJButton } from '../PJButton';

describe('PJButton', () => {
  it('renders an accessible button and calls onPress', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <PJButton label="Send interest" onPress={onPress} />
      </ThemeProvider>
    );

    await user.press(screen.getByRole('button', { name: 'Send interest' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('ignores presses while loading', async () => {
    const onPress = jest.fn();
    const user = userEvent.setup();
    await render(
      <ThemeProvider>
        <PJButton label="Submit" loading onPress={onPress} />
      </ThemeProvider>
    );

    await user.press(screen.getByRole('button', { name: 'Submit' }));

    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Submit' })).toBeDisabled();
  });
});

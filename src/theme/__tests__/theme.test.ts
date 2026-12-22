import { darkColors, lightColors } from '../colors';
import { createTheme } from '../theme';
import { typography, teluguTypography } from '../typography';

describe('createTheme', () => {
  it('exposes the light token set', () => {
    const theme = createTheme('light');

    expect(theme.dark).toBe(false);
    expect(theme.colors).toEqual(lightColors);
    expect(theme.colors.primary).toBe('#49264F');
    expect(theme.colors.background).toBe('#FBF8FC');
  });

  it('exposes the dark token set with semantic mappings', () => {
    const theme = createTheme('dark');

    expect(theme.dark).toBe(true);
    expect(theme.colors).toEqual(darkColors);
    expect(theme.colors.primary).toBe('#C5A9CE');
    expect(theme.colors.textOnPrimary).toBe('#241D29');
  });

  it('keeps layout constants aligned with the design specification', () => {
    const theme = createTheme('light');

    expect(theme.layout.primaryButtonHeight).toBe(52);
    expect(theme.layout.textInputHeight).toBe(54);
    expect(theme.layout.minTouchTarget).toBe(48);
    expect(theme.layout.screenPadding).toBe(16);
    expect(theme.radius.card).toBeGreaterThanOrEqual(18);
    expect(theme.radius.card).toBeLessThanOrEqual(22);
  });
});

describe('typography', () => {
  it('defines the specified type scale', () => {
    expect(typography.display.fontSize).toBe(32);
    expect(typography.h1.fontSize).toBe(28);
    expect(typography.h2.fontSize).toBe(24);
    expect(typography.h3.fontSize).toBe(20);
    expect(typography.h4.fontSize).toBe(18);
    expect(typography.bodyLarge.fontSize).toBe(16);
    expect(typography.body.fontSize).toBe(14);
    expect(typography.label.fontSize).toBe(13);
    expect(typography.caption.fontSize).toBe(12);
  });

  it('uses Manrope for Latin text and Noto Sans Telugu for Telugu text', () => {
    expect(typography.body.fontFamily).toBe('Manrope_400Regular');
    expect(teluguTypography.body.fontFamily).toBe('NotoSansTelugu_400Regular');
  });
});

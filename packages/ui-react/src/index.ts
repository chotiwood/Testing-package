// Component styles
import './styles.css';

// Theme engine re-exports (bundled — consumers don't need @zxc-tess/theme-engine-web)
export type {
  DesignTokens,
  ColorTokens,
  ColorTextTokens,
  FontTokens,
  FontFamilyTokens,
  FontSizeTokens,
  FontWeightTokens,
  FontLineHeightTokens,
  SpacingTokens,
  RadiusTokens,
  ShadowTokens,
  TransitionTokens,
} from 'theme-engine-web';

export {
  registerTheme,
  loadTheme,
  getRegisteredTenants,
  clearTokenRegistry,
  deepMerge,
  tokensToCssVars,
  applyTheme,
  clearTheme,
} from 'theme-engine-web';

// Components
export { ThemeProvider, useTheme } from './ThemeProvider';
export type { ThemeProviderProps } from './ThemeProvider';

export { Button } from './Button';
export type { ButtonProps, ButtonVariant, ButtonSize } from './Button';

export { Typography } from './Typography';
export type { TypographyProps, TypographyVariant } from './Typography';

export { Badge } from './Badge';
export type { BadgeProps, BadgeVariant, BadgeSize } from './Badge';

export { Input } from './Input';
export type { InputProps, InputSize } from './Input';

export { Tooltip } from './Tooltip';
export type { TooltipProps, TooltipPosition } from './Tooltip';

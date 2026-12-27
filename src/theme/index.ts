import { colors, palette }  from '../constants/colors';
import { typography, fontFamilies, fontSizes, lineHeights, letterSpacings } from '../constants/typography';
import { spacing, layout, radius, shadows, screen, scaleW, scaleH } from '../constants/spacing';

// ─── Theme object موحد ────────────────────────────────────────────────────────

export const theme = {
  colors,
  palette,
  typography,
  fontFamilies,
  fontSizes,
  lineHeights,
  letterSpacings,
  spacing,
  layout,
  radius,
  shadows,
  screen,
  scaleW,
  scaleH,
} as const;

export type Theme = typeof theme;

export default theme;
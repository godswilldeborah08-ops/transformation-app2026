export type AppearanceMode = 'light' | 'dark' | 'system';

export interface ThemeTokens {
  botanicalGreen: string;
  deepBotanicalGreen: string;
  freshLeafGreen: string;
  warmIvory: string;
  paleSage: string;
  warmCream: string;
  charcoalGreen: string;
}

export const DEFAULT_THEME_TOKENS: ThemeTokens = {
  botanicalGreen: '#398B18',
  deepBotanicalGreen: '#174B24',
  freshLeafGreen: '#70B92C',
  warmIvory: '#FFFBEA',
  paleSage: '#EEF5E7',
  warmCream: '#F7F2DF',
  charcoalGreen: '#263229',
};

export const DARK_THEME_PALETTE = {
  primaryBg: '#111A14',
  secondaryBg: '#19251C',
  surfaceBg: '#223027',
  elevatedBg: '#2B3A30',
  primaryGreen: '#70B92C',
  secondaryGreen: '#8BCB56',
  primaryText: '#F5F7F2',
  secondaryText: '#B5C1B5',
  mutedText: '#89988B',
  border: '#354439',
  accentHighlight: '#A5D977',
};

export const OFFICIAL_LOGO_PATH =
  '/assets/aistudio/4e483c73-55cf-4230-a30a-c7b3d4f7aec6_3649030f.jpeg';

export function resolveEffectiveTheme(mode: AppearanceMode): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function applyAppearanceClass(mode: AppearanceMode): 'light' | 'dark' {
  const effective = resolveEffectiveTheme(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.classList.toggle('dark', effective === 'dark');
    document.documentElement.style.colorScheme = effective;
  }
  return effective;
}

export function applyThemeTokens(tokens: ThemeTokens): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--t-botanical', tokens.botanicalGreen);
  root.style.setProperty('--t-deep-botanical', tokens.deepBotanicalGreen);
  root.style.setProperty('--t-fresh-leaf', tokens.freshLeafGreen);
  root.style.setProperty('--t-warm-ivory', tokens.warmIvory);
  root.style.setProperty('--t-pale-sage', tokens.paleSage);
  root.style.setProperty('--t-warm-cream', tokens.warmCream);
  root.style.setProperty('--t-charcoal', tokens.charcoalGreen);
}

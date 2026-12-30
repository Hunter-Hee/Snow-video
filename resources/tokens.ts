import { Easing } from 'remotion';

// ============================================================================
// Canvas & Window Geometry (1920x1080 @ 60fps, 8pt Grid)
// ============================================================================
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 60;

export const WINDOW_WIDTH = 1480;
export const WINDOW_HEIGHT = 860;
export const WINDOW_LEFT = (VIDEO_WIDTH - WINDOW_WIDTH) / 2; // 220
export const WINDOW_TOP = (VIDEO_HEIGHT - WINDOW_HEIGHT) / 2; // 110
export const TITLEBAR_HEIGHT = 44;

// ============================================================================
// Pillar 1: Typography & Language Fallbacks (20px Optical Threshold)
// ============================================================================
export type LanguageCode = 'en' | 'zh' | 'ja' | 'ko';

export const FONT_STACKS: Record<
  LanguageCode,
  { display: string; text: string; mono: string }
> = {
  en: {
    display: "'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
    text: "'SF Pro Text', -apple-system, BlinkMacSystemFont, sans-serif",
    mono: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
  },
  zh: {
    display: "'SF Pro Display', 'PingFang SC', 'MiSans', 'Noto Sans SC', sans-serif",
    text: "'SF Pro Text', 'PingFang SC', 'MiSans', 'Noto Sans SC', sans-serif",
    mono: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
  },
  ja: {
    display: "'SF Pro Display', 'Hiragino Sans', 'Noto Sans JP', sans-serif",
    text: "'SF Pro Text', 'Hiragino Sans', 'Noto Sans JP', sans-serif",
    mono: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
  },
  ko: {
    display: "'SF Pro Display', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
    text: "'SF Pro Text', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif",
    mono: "'SF Mono', 'JetBrains Mono', Consolas, monospace",
  },
};

export const TYPOGRAPHY = {
  intertitleHeroSize: 76, // ~7.0% of 1080p height
  intertitleWeight: 600,
  intertitleTracking: '-0.028em',
  intertitleLineHeight: 1.12,
  intertitleHoldFrames: 64, // ~1.07s pure static hold @ 60fps
} as const;

// ============================================================================
// Pillar 2: Concentric Border Radius (Outer = Inner + Padding)
// ============================================================================
export const RADII = {
  window: 20,
  panel: 14,
  card: 12,
  control: 10,
  box: 6,
  chip: 4,
  pill: 9999,
} as const;

// ============================================================================
// Pillar 3: 8pt Spacing Scale & Camera Framing Presets
// ============================================================================
export const SPACING = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export type FramingPresetId = 'F1' | 'F2' | 'F3';

export const FRAMING_PRESETS: Record<
  FramingPresetId,
  { id: FramingPresetId; label: string; baseScale: number; closeupRange: [number, number] }
> = {
  F1: { id: 'F1', label: 'Classic Margin', baseScale: 1.0, closeupRange: [1.18, 1.42] },
  F2: { id: 'F2', label: 'Ultra-Thin Margin', baseScale: 1.22, closeupRange: [1.32, 1.58] },
  F3: { id: 'F3', label: 'Edge-to-Edge Full', baseScale: 1.3, closeupRange: [1.4, 1.65] },
};

// ============================================================================
// Pillar 4: Deterministic Zero-Jitter Easing Curves
// ============================================================================
export const APPLE_EASE = Easing.bezier(0.4, 0, 0.2, 1);
export const APPLE_EASE_OUT = Easing.bezier(0.22, 1, 0.36, 1);

// ============================================================================
// Pillar 5: Frosted Glass & Vibrancy (Light & Dark)
// ============================================================================
export const GLASS = {
  filter: 'blur(20px) saturate(180%)',
  light: {
    bg: 'rgba(255, 255, 255, 0.80)',
    titlebarBg: 'rgba(255, 255, 255, 0.88)',
    border: 'rgba(255, 255, 255, 0.55)',
    inset: 'inset 0 1px 0 rgba(255, 255, 255, 0.75)',
  },
  dark: {
    bg: 'rgba(40, 42, 48, 0.80)',
    titlebarBg: 'rgba(38, 40, 46, 0.90)',
    border: 'rgba(255, 255, 255, 0.16)',
    inset: 'inset 0 1px 0 rgba(255, 255, 255, 0.22)',
  },
} as const;

// ============================================================================
// Pillar 6: AppKit Opacity Hierarchy
// ============================================================================
export const OPACITY_LIGHT = {
  primary: 'rgba(0, 0, 0, 0.85)',
  secondary: 'rgba(0, 0, 0, 0.50)',
  tertiary: 'rgba(0, 0, 0, 0.26)',
  quaternary: 'rgba(0, 0, 0, 0.10)',
} as const;

export const OPACITY_DARK = {
  primary: 'rgba(255, 255, 255, 0.92)',
  secondary: 'rgba(255, 255, 255, 0.55)',
  tertiary: 'rgba(255, 255, 255, 0.28)',
  quaternary: 'rgba(255, 255, 255, 0.12)',
} as const;

// ============================================================================
// Pillar 7: Unified Directional Shadows (Single-Light Rule)
// ============================================================================
export type ShadowPresetId = 'S1' | 'S2' | 'S3' | 'S4';

export interface ShadowPreset {
  id: ShadowPresetId;
  direction: 'down-right' | 'down';
  windowLight: string;
  windowDark: string;
  toastLight: string;
  toastDark: string;
  cursorDropShadow: string;
  textShadow: (alpha: number, isDarkStage: boolean) => string;
}

export const SHADOW_PRESETS: Record<ShadowPresetId, ShadowPreset> = {
  S1: {
    id: 'S1',
    direction: 'down-right',
    windowLight:
      '0 0 0 0.5px rgba(0,0,0,0.10), 2px 4px 8px -2px rgba(0,0,0,0.08), 10px 22px 34px -8px rgba(0,0,0,0.14), 18px 40px 62px -14px rgba(0,0,0,0.15), inset 1px 1px 0 rgba(255,255,255,0.78)',
    windowDark:
      '0 0 0 0.5px rgba(255,255,255,0.16), 4px 8px 16px -3px rgba(0,0,0,0.45), 14px 28px 48px -10px rgba(0,0,0,0.55), 24px 48px 76px -16px rgba(0,0,0,0.50), inset 1px 1px 0 rgba(255,255,255,0.14)',
    toastLight:
      '0 0 0 0.5px rgba(0,0,0,0.08), 2px 6px 14px -3px rgba(0,0,0,0.10), 6px 14px 28px -6px rgba(0,0,0,0.12)',
    toastDark:
      '0 0 0 0.5px rgba(255,255,255,0.14), 4px 10px 24px -4px rgba(0,0,0,0.50)',
    cursorDropShadow: 'drop-shadow(2px 5px 6px rgba(15, 23, 42, 0.26))',
    textShadow: (a, isDark) =>
      isDark
        ? `2px 4px 6px rgba(0,0,0,${(0.45 * a).toFixed(3)}), 6px 14px 18px rgba(0,0,0,${(0.35 * a).toFixed(3)})`
        : `2px 4px 4px rgba(0,0,0,${(0.14 * a).toFixed(3)}), 6px 13px 14px rgba(0,0,0,${(0.10 * a).toFixed(3)})`,
  },
  S2: {
    id: 'S2',
    direction: 'down-right',
    windowLight:
      '0 0 0 0.5px rgba(0,0,0,0.09), 4px 8px 14px -3px rgba(0,0,0,0.10), 16px 34px 52px -10px rgba(0,0,0,0.18), 30px 62px 86px -16px rgba(0,0,0,0.20), inset 1px 1px 0 rgba(255,255,255,0.80)',
    windowDark:
      '0 0 0 0.5px rgba(255,255,255,0.15), 6px 12px 22px -4px rgba(0,0,0,0.52), 20px 40px 64px -12px rgba(0,0,0,0.62), 34px 68px 96px -18px rgba(0,0,0,0.55)',
    toastLight:
      '0 0 0 0.5px rgba(0,0,0,0.08), 4px 10px 22px -4px rgba(0,0,0,0.14), 10px 22px 38px -8px rgba(0,0,0,0.14)',
    toastDark:
      '0 0 0 0.5px rgba(255,255,255,0.14), 6px 14px 32px -6px rgba(0,0,0,0.58)',
    cursorDropShadow: 'drop-shadow(3px 7px 8px rgba(15, 23, 42, 0.30))',
    textShadow: (a, isDark) =>
      isDark
        ? `3px 7px 8px rgba(0,0,0,${(0.50 * a).toFixed(3)}), 12px 24px 28px rgba(0,0,0,${(0.40 * a).toFixed(3)})`
        : `3px 7px 6px rgba(0,0,0,${(0.16 * a).toFixed(3)}), 12px 24px 26px rgba(0,0,0,${(0.14 * a).toFixed(3)}), 20px 38px 42px rgba(0,0,0,${(0.08 * a).toFixed(3)})`,
  },
  S3: {
    id: 'S3',
    direction: 'down',
    windowLight:
      '0 0 0 0.5px rgba(0,0,0,0.10), 0px 5px 10px -3px rgba(0,0,0,0.09), 0px 22px 36px -10px rgba(0,0,0,0.15), 0px 40px 64px -16px rgba(0,0,0,0.14), inset 0 1px 0 rgba(255,255,255,0.78)',
    windowDark:
      '0 0 0 0.5px rgba(255,255,255,0.16), 0px 8px 18px -4px rgba(0,0,0,0.50), 0px 26px 48px -12px rgba(0,0,0,0.58)',
    toastLight:
      '0 0 0 0.5px rgba(0,0,0,0.08), 0px 8px 20px -4px rgba(0,0,0,0.12)',
    toastDark:
      '0 0 0 0.5px rgba(255,255,255,0.14), 0px 10px 26px -5px rgba(0,0,0,0.52)',
    cursorDropShadow: 'drop-shadow(0px 5px 6px rgba(15, 23, 42, 0.26))',
    textShadow: (a, isDark) =>
      isDark
        ? `0px 4px 6px rgba(0,0,0,${(0.45 * a).toFixed(3)}), 0px 12px 18px rgba(0,0,0,${(0.35 * a).toFixed(3)})`
        : `0px 4px 4px rgba(0,0,0,${(0.14 * a).toFixed(3)}), 0px 12px 14px rgba(0,0,0,${(0.10 * a).toFixed(3)})`,
  },
  S4: {
    id: 'S4',
    direction: 'down-right',
    windowLight:
      '0 0 0 0.5px rgba(0,0,0,0.11), 2px 4px 8px -1px rgba(0,0,0,0.10), 6px 12px 18px -4px rgba(0,0,0,0.11), inset 1px 1px 0 rgba(255,255,255,0.72)',
    windowDark:
      '0 0 0 0.5px rgba(255,255,255,0.16), 3px 6px 14px -2px rgba(0,0,0,0.48), 8px 16px 26px -6px rgba(0,0,0,0.42)',
    toastLight:
      '0 0 0 0.5px rgba(0,0,0,0.09), 2px 4px 10px -2px rgba(0,0,0,0.10)',
    toastDark:
      '0 0 0 0.5px rgba(255,255,255,0.14), 2px 6px 14px -3px rgba(0,0,0,0.45)',
    cursorDropShadow: 'drop-shadow(1.5px 3.5px 4px rgba(15, 23, 42, 0.24))',
    textShadow: (a, isDark) =>
      isDark
        ? `1.5px 3px 4px rgba(0,0,0,${(0.42 * a).toFixed(3)}), 3px 6px 10px rgba(0,0,0,${(0.28 * a).toFixed(3)})`
        : `1.5px 3px 3px rgba(0,0,0,${(0.14 * a).toFixed(3)}), 3px 6px 8px rgba(0,0,0,${(0.07 * a).toFixed(3)})`,
  },
};

// ============================================================================
// Pillar 8: Emboss & Surface Finish Presets (Isolated from Outer Shadow)
// ============================================================================
export type EmbossPresetId = 'E1' | 'E2' | 'E3' | 'E5';

// ============================================================================
// Pillar 9: Controlled Color Token Pools (9 Stage BGs x 7 Intertitle Inks)
// ============================================================================
export const STAGE_BG_POOL = {
  'BG-1': '#FFFFFF', // Pure Ceramic
  'BG-2': '#F5F5F7', // Studio Off-White
  'BG-3': '#EAE6DF', // Warm Sand
  'BG-4': '#E5E5EA', // Apple Light Gray (Default Light)
  'BG-5': '#D6D8DF', // Cool Aluminum
  'BG-6': '#8E8E93', // Apple System Gray
  'BG-7': '#3A3A3C', // Deep Graphite
  'BG-8': '#1C1C1E', // Space Charcoal (Default Dark)
  'BG-9': '#000000', // Obsidian Black
} as const;

export const TEXT_INK_POOL = {
  'TX-1': '#000000', // Pure Obsidian (Default Light)
  'TX-2': '#1D1D1F', // Apple Ink
  'TX-3': '#3A3A3C', // Deep Graphite
  'TX-4': '#8E8E93', // System Gray (Muted Secondary)
  'TX-5': '#F5F5F7', // Soft Titanium (Default Dark)
  'TX-6': '#FFFFFF', // Pure Snow
  'TX-7': '#0071E3', // Apple Blue (Optional Keyword Accent)
} as const;

export type StageBgId = keyof typeof STAGE_BG_POOL;
export type TextInkId = keyof typeof TEXT_INK_POOL;
export type PairingPresetId = 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7' | 'P8' | 'P9';

export interface PairingPreset {
  id: PairingPresetId;
  name: string;
  bgId: StageBgId;
  bg: string;
  textId: TextInkId;
  text: string;
  isDarkStage: boolean;
  accent?: string;
}

export const PAIRING_PRESETS: Record<PairingPresetId, PairingPreset> = {
  P1: { id: 'P1', name: 'Apple Classic Light', bgId: 'BG-4', bg: '#E5E5EA', textId: 'TX-1', text: '#000000', isDarkStage: false },
  P2: { id: 'P2', name: 'Studio Off-White', bgId: 'BG-2', bg: '#F5F5F7', textId: 'TX-2', text: '#1D1D1F', isDarkStage: false },
  P3: { id: 'P3', name: 'Pure Ceramic', bgId: 'BG-1', bg: '#FFFFFF', textId: 'TX-2', text: '#1D1D1F', isDarkStage: false, accent: '#0071E3' },
  P4: { id: 'P4', name: 'Warm Sand Paper', bgId: 'BG-3', bg: '#EAE6DF', textId: 'TX-2', text: '#1D1D1F', isDarkStage: false },
  P5: { id: 'P5', name: 'Cool Aluminum', bgId: 'BG-5', bg: '#D6D8DF', textId: 'TX-1', text: '#000000', isDarkStage: false },
  P6: { id: 'P6', name: 'Apple System Gray', bgId: 'BG-6', bg: '#8E8E93', textId: 'TX-6', text: '#FFFFFF', isDarkStage: true },
  P7: { id: 'P7', name: 'Deep Graphite', bgId: 'BG-7', bg: '#3A3A3C', textId: 'TX-6', text: '#FFFFFF', isDarkStage: true },
  P8: { id: 'P8', name: 'Space Charcoal', bgId: 'BG-8', bg: '#1C1C1E', textId: 'TX-5', text: '#F5F5F7', isDarkStage: true },
  P9: { id: 'P9', name: 'Obsidian Keynote', bgId: 'BG-9', bg: '#000000', textId: 'TX-6', text: '#FFFFFF', isDarkStage: true },
};

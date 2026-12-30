import React from 'react';
import { Lock, RotateCw, ChevronLeft, ChevronRight, Share, Plus, Copy } from 'lucide-react';
import {
  FONT_STACKS,
  GLASS,
  OPACITY_DARK,
  OPACITY_LIGHT,
  RADII,
  SHADOW_PRESETS,
  TITLEBAR_HEIGHT,
  WINDOW_HEIGHT,
  WINDOW_LEFT,
  WINDOW_TOP,
  WINDOW_WIDTH,
  type LanguageCode,
  type ShadowPresetId,
} from './tokens';

export interface MacWindowProps {
  /** 'safari' shows frosted address bar; 'desktop' shows clean native macOS app titlebar */
  mode?: 'safari' | 'desktop';
  /** Window chrome theme matching the product's own light/dark mode */
  chromeTheme?: 'light' | 'dark';
  /** URL shown in safari mode or app title in desktop mode */
  titleText: string;
  /** Viewport background matching the product's real page background */
  viewportBg?: string;
  /** Active unified shadow preset */
  shadowPreset?: ShadowPresetId;
  /** Whether outer stage background is dark (for shadow contrast) */
  isDarkStage?: boolean;
  language?: LanguageCode;
  entranceScale?: number;
  entranceTranslateY?: number;
  entranceOpacity?: number;
  children: React.ReactNode;
}

/**
 * Dual-mode Zero-Jitter macOS Window (Safari Browser or Native Desktop App).
 * Omits inner CSS transform once settled so Chromium never double-composites sub-pixels.
 */
export const MacWindow: React.FC<MacWindowProps> = ({
  mode = 'safari',
  chromeTheme = 'light',
  titleText,
  viewportBg,
  shadowPreset = 'S1',
  isDarkStage = false,
  language = 'en',
  entranceScale = 1,
  entranceTranslateY = 0,
  entranceOpacity = 1,
  children,
}) => {
  const isSettled = entranceScale === 1 && entranceTranslateY === 0;
  const isDarkChrome = chromeTheme === 'dark';
  const glass = isDarkChrome ? GLASS.dark : GLASS.light;
  const opacity = isDarkChrome ? OPACITY_DARK : OPACITY_LIGHT;
  const shadow = SHADOW_PRESETS[shadowPreset];
  const resolvedBg = viewportBg ?? (isDarkChrome ? '#14161A' : '#F8FAFC');
  const fontText = FONT_STACKS[language].text;

  return (
    <div
      data-testid="mac-window"
      data-shadow-preset={shadowPreset}
      style={{
        position: 'absolute',
        left: WINDOW_LEFT,
        top: WINDOW_TOP,
        width: WINDOW_WIDTH,
        height: WINDOW_HEIGHT,
        borderRadius: RADII.window,
        overflow: 'hidden',
        backgroundColor: resolvedBg,
        fontFamily: fontText,
        opacity: entranceOpacity,
        transform: isSettled
          ? undefined
          : `translate3d(0, ${Math.round(entranceTranslateY)}px, 0) scale(${entranceScale})`,
        transformOrigin: '50% 50%',
        boxShadow: isDarkStage ? shadow.windowDark : shadow.windowLight,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Frosted macOS Titlebar (44px) */}
      <div
        style={{
          height: TITLEBAR_HEIGHT,
          flexShrink: 0,
          backgroundColor: glass.titlebarBg,
          backdropFilter: GLASS.filter,
          WebkitBackdropFilter: GLASS.filter,
          borderBottom: `1px solid ${opacity.quaternary}`,
          boxShadow: glass.inset,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          position: 'relative',
          zIndex: 40,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 12, height: 12, borderRadius: RADII.pill, backgroundColor: '#FF5F57', border: '0.5px solid rgba(0,0,0,0.14)', display: 'inline-block' }} />
            <span style={{ width: 12, height: 12, borderRadius: RADII.pill, backgroundColor: '#FEBC2E', border: '0.5px solid rgba(0,0,0,0.14)', display: 'inline-block' }} />
            <span style={{ width: 12, height: 12, borderRadius: RADII.pill, backgroundColor: '#28C840', border: '0.5px solid rgba(0,0,0,0.14)', display: 'inline-block' }} />
          </div>
          {mode === 'safari' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: opacity.tertiary }}>
              <ChevronLeft size={16} strokeWidth={2} />
              <ChevronRight size={16} strokeWidth={2} opacity={0.5} />
            </div>
          )}
        </div>

        {mode === 'safari' ? (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              width: 480,
              height: 28,
              borderRadius: 8,
              backgroundColor: isDarkChrome ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.045)',
              border: `0.5px solid ${isDarkChrome ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.06)'}`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              fontSize: 12.5,
              fontFamily: fontText,
              color: opacity.secondary,
              fontWeight: 500,
              letterSpacing: '-0.006em',
            }}
          >
            <Lock size={11} strokeWidth={2.2} color={opacity.secondary} />
            <span>{titleText}</span>
            <RotateCw
              size={11}
              strokeWidth={2}
              color={opacity.tertiary}
              style={{ position: 'absolute', right: 10 }}
            />
          </div>
        ) : (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: 13,
              fontWeight: 600,
              color: opacity.secondary,
              letterSpacing: '-0.01em',
            }}
          >
            {titleText}
          </div>
        )}

        {mode === 'safari' ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, color: opacity.secondary }}>
            <Share size={14} strokeWidth={1.8} />
            <Plus size={15} strokeWidth={1.8} />
            <Copy size={13.5} strokeWidth={1.8} />
          </div>
        ) : (
          <div style={{ width: 64 }} />
        )}
      </div>

      {/* App Viewport (1480 x 816) */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          width: WINDOW_WIDTH,
          height: WINDOW_HEIGHT - TITLEBAR_HEIGHT,
          overflow: 'hidden',
          backgroundColor: resolvedBg,
        }}
      >
        {children}
      </div>
    </div>
  );
};

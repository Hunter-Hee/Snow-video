import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import {
  APPLE_EASE,
  APPLE_EASE_OUT,
  GLASS,
  RADII,
  SHADOW_PRESETS,
  type ShadowPresetId,
} from './tokens';

/** U2: 8-frame short optical crossfade wrapper */
export const SoftCrossfade: React.FC<{
  durationInFrames: number;
  fadeFrames?: number;
  children: React.ReactNode;
}> = ({ durationInFrames, fadeFrames = 8, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, fadeFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE,
  });
  const fadeOut = interpolate(frame, [durationInFrames - fadeFrames, durationInFrames], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE,
  });
  return <div style={{ opacity: fadeIn * fadeOut, width: '100%', height: '100%' }}>{children}</div>;
};

/** U3: Window glide-in parameters that settle to exact constants (zero overshoot) */
export function useWindowGlideIn(startFrame = 0, duration = 28) {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [startFrame, startFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE_OUT,
  });
  if (p >= 0.999) {
    return { entranceScale: 1, entranceTranslateY: 0, entranceOpacity: 1 };
  }
  return {
    entranceScale: 0.97 + p * 0.03,
    entranceTranslateY: (1 - p) * 32,
    entranceOpacity: p,
  };
}

/** U5: Smooth finite-duration accordion expansion */
export const AccordionExpand: React.FC<{
  openAtFrame: number;
  duration?: number;
  expandedHeight: number;
  marginTop?: number;
  children: React.ReactNode;
}> = ({ openAtFrame, duration = 24, expandedHeight, marginTop = 12, children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [openAtFrame, openAtFrame + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE_OUT,
  });
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        height: Math.round(expandedHeight * p),
        marginTop: Math.round(marginTop * p),
        opacity: p >= 0.999 ? 1 : p,
        overflow: 'hidden',
      }}
    >
      {children}
    </div>
  );
};

/** U6: Apple Frosted Glass Toast Pill (Light & Dark Vibrancy) */
export const FrostedToast: React.FC<{
  showAtFrame: number;
  holdFrames?: number;
  theme?: 'light' | 'dark';
  shadowPreset?: ShadowPresetId;
  accentColor?: string;
  children: React.ReactNode;
}> = ({
  showAtFrame,
  holdFrames = 96,
  theme = 'light',
  shadowPreset = 'S1',
  accentColor = '#16A34A',
  children,
}) => {
  const frame = useCurrentFrame();
  const inP = interpolate(frame, [showAtFrame, showAtFrame + 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE_OUT,
  });
  const outP = interpolate(frame, [showAtFrame + holdFrames, showAtFrame + holdFrames + 18], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE,
  });
  const opacity = inP * outP;
  if (opacity <= 0.005) return null;

  const isDark = theme === 'dark';
  const glass = isDark ? GLASS.dark : GLASS.light;
  const shadow = SHADOW_PRESETS[shadowPreset];

  return (
    <div
      data-testid="frosted-toast"
      style={{
        position: 'absolute',
        top: 18,
        left: '50%',
        transform: `translate(-50%, ${Math.round((1 - inP) * -14)}px)`,
        opacity,
        padding: '10px 20px',
        borderRadius: RADII.pill,
        backgroundColor: glass.bg,
        backdropFilter: GLASS.filter,
        WebkitBackdropFilter: GLASS.filter,
        border: `1px solid ${glass.border}`,
        boxShadow: `${glass.inset}, ${isDark ? shadow.toastDark : shadow.toastLight}`,
        display: 'flex',
        alignItems: 'center',
        gap: 9,
        fontSize: 13.5,
        fontWeight: 600,
        color: isDark ? '#F5F5F7' : '#111318',
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: RADII.pill,
          backgroundColor: accentColor,
          color: '#FFFFFF',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 11,
          fontWeight: 700,
        }}
      >
        ✓
      </span>
      <span>{children}</span>
    </div>
  );
};

/** U7: Deterministic character-by-character typing output with blinking caret */
export const TypingInput: React.FC<{
  text: string;
  placeholder?: string;
  startFrame: number;
  durationFrames?: number;
  caretColor?: string;
}> = ({ text, placeholder = '', startFrame, durationFrames = 48, caretColor = '#0071E3' }) => {
  const frame = useCurrentFrame();
  const count = Math.floor(
    interpolate(frame, [startFrame, startFrame + durationFrames], [0, text.length], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  );
  const active = frame >= startFrame - 2 && frame <= startFrame + durationFrames + 8;
  const caretOn = active && Math.floor(frame / 16) % 2 === 0;
  const shown = text.slice(0, count);

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center' }}>
      <span style={{ opacity: shown ? 1 : 0.45 }}>{shown || placeholder}</span>
      {caretOn && (
        <span
          style={{
            display: 'inline-block',
            width: 2,
            height: '1.1em',
            backgroundColor: caretColor,
            marginLeft: 2,
          }}
        />
      )}
    </span>
  );
};

/** U8: Smooth SVG hollow donut chart stroke sweep */
export const DonutProgress: React.FC<{
  startFrame: number;
  duration?: number;
  targetRatio: number; // 0..1
  size?: number;
  strokeWidth?: number;
  strokeColor?: string;
  trackColor?: string;
}> = ({
  startFrame,
  duration = 36,
  targetRatio,
  size = 104,
  strokeWidth = 10,
  strokeColor = '#0071E3',
  trackColor = '#E2E8F0',
}) => {
  const frame = useCurrentFrame();
  const ratio = interpolate(frame, [startFrame, startFrame + duration], [0, targetRatio], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE_OUT,
  });
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={strokeWidth} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={`${(c * ratio).toFixed(2)} ${c.toFixed(2)}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
};

/** U9: Focused callout border + soft highlight ring */
export const SpotlightCallout: React.FC<{
  activeFrom: number;
  duration?: number;
  borderRadius?: number;
  accentColor?: string;
  children: React.ReactNode;
}> = ({ activeFrom, duration = 18, borderRadius = RADII.card, accentColor = '0, 113, 227', children }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [activeFrom, activeFrom + duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: APPLE_EASE_OUT,
  });
  return (
    <div
      style={{
        borderRadius,
        boxShadow:
          p > 0.01
            ? `0 0 0 ${(2 * p).toFixed(2)}px rgba(${accentColor}, ${(0.85 * p).toFixed(3)}), 0 0 0 ${(6 * p).toFixed(2)}px rgba(${accentColor}, ${(0.14 * p).toFixed(3)})`
            : undefined,
      }}
    >
      {children}
    </div>
  );
};

/** Synchronized tactile SFX trigger helper */
export const SfxCue: React.FC<{
  from: number;
  sound: 'click' | 'toggle' | 'whoosh' | 'success';
  volume?: number;
}> = ({ from, sound, volume = 0.45 }) => (
  <Sequence from={from} durationInFrames={48}>
    <Audio src={staticFile(`sfx/${sound}.wav`)} volume={volume} />
  </Sequence>
);

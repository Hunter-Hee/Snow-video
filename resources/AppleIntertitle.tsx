import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import {
  APPLE_EASE,
  APPLE_EASE_OUT,
  FONT_STACKS,
  PAIRING_PRESETS,
  SHADOW_PRESETS,
  TYPOGRAPHY,
  type EmbossPresetId,
  type LanguageCode,
  type PairingPresetId,
  type ShadowPresetId,
} from './tokens';

export type IntertitleVariant =
  | 'softRise'       // A1 (default)
  | 'trackingLock'   // A2
  | 'splitMerge'     // A3
  | 'scaleFocus'     // A4
  | 'blurDissolve'   // A5
  | 'letterSweep'    // A6
  | 'horizonWipe'    // A7
  | 'staggerCascade'; // A8

export interface AppleIntertitleProps {
  headline: string;
  /** Second line used by A8 staggerCascade */
  secondLine?: string;
  variant?: IntertitleVariant;
  durationInFrames: number;
  pairing?: PairingPresetId;
  stageBg?: string;
  textColor?: string;
  isDarkStage?: boolean;
  emboss?: EmbossPresetId;
  shadow?: ShadowPresetId;
  language?: LanguageCode;
  fontSize?: number;
}

function getEmbossStyle(
  emboss: EmbossPresetId,
  isDarkStage: boolean,
  baseColor: string,
  settled: boolean
): React.CSSProperties {
  if (emboss === 'E1') {
    return {
      backgroundImage: isDarkStage
        ? 'linear-gradient(180deg, #FFFFFF 0%, #E5E7EE 55%, #B8BECB 100%)'
        : 'linear-gradient(180deg, #3A3F4A 0%, #121419 42%, #000000 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
    };
  }
  if (emboss === 'E5') {
    return {
      backgroundImage: isDarkStage
        ? 'linear-gradient(158deg, #FFFFFF 0%, #A9B0BE 32%, #F5F7FA 55%, #7B8291 84%, #DCE1EA 100%)'
        : 'linear-gradient(158deg, #5A6170 0%, #17191F 34%, #3D4350 56%, #060709 86%, #242830 100%)',
      WebkitBackgroundClip: 'text',
      backgroundClip: 'text',
      color: 'transparent',
    };
  }
  // E2 (Letterpress) & E3 (Crisp Emboss) activate ONLY when settled to prevent motion bevel flicker
  if (emboss === 'E2') {
    return {
      color: baseColor,
      textShadow: !settled
        ? 'none'
        : isDarkStage
          ? '0px -1.5px 0px rgba(0,0,0,0.90), 0px 1px 0px rgba(255,255,255,0.24)'
          : '0px 1.5px 0px rgba(255,255,255,0.88), 0px -1px 0px rgba(0,0,0,0.22)',
    };
  }
  return {
    color: baseColor,
    textShadow: !settled
      ? 'none'
      : isDarkStage
        ? '-1px -1px 0px rgba(255,255,255,0.45), 1.5px 2px 0px rgba(0,0,0,0.88)'
        : '-1px -1px 0px rgba(255,255,255,0.72), 1.5px 1.5px 0px rgba(0,0,0,0.34)',
  };
}

const InkGlyph: React.FC<{
  children: React.ReactNode;
  shadowAlpha: number;
  settled: boolean;
  emboss: EmbossPresetId;
  shadow: ShadowPresetId;
  isDarkStage: boolean;
  baseColor: string;
}> = ({ children, shadowAlpha, settled, emboss, shadow, isDarkStage, baseColor }) => {
  const castShadow = SHADOW_PRESETS[shadow].textShadow(shadowAlpha, isDarkStage);
  const faceStyle = getEmbossStyle(emboss, isDarkStage, baseColor, settled);

  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      <span
        aria-hidden
        data-testid="intertitle-shadow"
        style={{
          position: 'absolute',
          inset: 0,
          color: 'transparent',
          textShadow: castShadow,
          pointerEvents: 'none',
        }}
      >
        {children}
      </span>
      <span style={{ position: 'relative', ...faceStyle }}>{children}</span>
    </span>
  );
};

/**
 * All 8 Zero-Jitter Apple Keynote Intertitle Reveals (A1 - A8).
 * Never wraps shadows in clipPath or overflow:hidden, eliminating bottom shadow cut lines.
 */
export const AppleIntertitle: React.FC<AppleIntertitleProps> = ({
  headline,
  secondLine,
  variant = 'softRise',
  durationInFrames,
  pairing = 'P1',
  stageBg,
  textColor,
  isDarkStage,
  emboss = 'E1',
  shadow = 'S1',
  language = 'en',
  fontSize = TYPOGRAPHY.intertitleHeroSize,
}) => {
  const frame = useCurrentFrame();
  const preset = PAIRING_PRESETS[pairing];
  const bg = stageBg ?? preset.bg;
  const color = textColor ?? preset.text;
  const dark = isDarkStage ?? preset.isDarkStage;

  const outOpacity = interpolate(
    frame,
    [durationInFrames - 10, durationInFrames - 1],
    [1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: APPLE_EASE }
  );

  const baseTitleStyle: React.CSSProperties = {
    fontFamily: FONT_STACKS[language].display,
    fontSize,
    fontWeight: TYPOGRAPHY.intertitleWeight,
    letterSpacing: TYPOGRAPHY.intertitleTracking,
    lineHeight: TYPOGRAPHY.intertitleLineHeight,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  };

  let content: React.ReactNode = null;

  if (variant === 'softRise') {
    const words = headline.split(' ');
    content = (
      <div style={{ ...baseTitleStyle, gap: '0.26em' }}>
        {words.map((word, idx) => {
          const start = 4 + idx * 5;
          const p = interpolate(frame, [start, start + 22], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: APPLE_EASE_OUT,
          });
          const settled = p >= 0.999;
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                opacity: settled ? 1 : p,
                transform: settled ? undefined : `translateY(${((1 - p) * 28).toFixed(2)}px)`,
                filter: settled ? undefined : `blur(${((1 - p) * 4).toFixed(2)}px)`,
              }}
            >
              <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
                {word}
              </InkGlyph>
            </span>
          );
        })}
      </div>
    );
  } else if (variant === 'trackingLock') {
    const p = interpolate(frame, [4, 28], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE_OUT,
    });
    const settled = p >= 0.999;
    const tracking = settled ? -0.028 : 0.11 - p * 0.138;
    content = (
      <div
        style={{
          ...baseTitleStyle,
          letterSpacing: `${tracking.toFixed(4)}em`,
          opacity: settled ? 1 : p,
          filter: settled ? undefined : `blur(${((1 - p) * 5).toFixed(2)}px)`,
        }}
      >
        <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
          {headline}
        </InkGlyph>
      </div>
    );
  } else if (variant === 'splitMerge') {
    const words = headline.split(' ');
    const mid = Math.ceil(words.length / 2);
    const leftText = words.slice(0, mid).join(' ');
    const rightText = words.slice(mid).join(' ');
    const p = interpolate(frame, [4, 26], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE_OUT,
    });
    const settled = p >= 0.999;
    const dist = (1 - p) * 76;
    content = (
      <div style={{ ...baseTitleStyle, gap: '0.28em' }}>
        <span style={{ display: 'inline-block', opacity: settled ? 1 : p, transform: settled ? undefined : `translateX(${(-dist).toFixed(2)}px)` }}>
          <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
            {leftText}
          </InkGlyph>
        </span>
        {rightText && (
          <span style={{ display: 'inline-block', opacity: settled ? 1 : p, transform: settled ? undefined : `translateX(${dist.toFixed(2)}px)` }}>
            <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
              {rightText}
            </InkGlyph>
          </span>
        )}
      </div>
    );
  } else if (variant === 'scaleFocus') {
    const p = interpolate(frame, [4, 26], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE_OUT,
    });
    const settled = p >= 0.999;
    content = (
      <div
        style={{
          ...baseTitleStyle,
          opacity: settled ? 1 : p,
          transform: settled ? undefined : `scale(${(1.16 - p * 0.16).toFixed(4)})`,
          filter: settled ? undefined : `blur(${((1 - p) * 10).toFixed(2)}px)`,
        }}
      >
        <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
          {headline}
        </InkGlyph>
      </div>
    );
  } else if (variant === 'blurDissolve') {
    const p = interpolate(frame, [4, 28], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE,
    });
    const settled = p >= 0.999;
    content = (
      <div
        style={{
          ...baseTitleStyle,
          opacity: settled ? 1 : p,
          filter: settled ? undefined : `blur(${((1 - p) * 15).toFixed(2)}px)`,
        }}
      >
        <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
          {headline}
        </InkGlyph>
      </div>
    );
  } else if (variant === 'letterSweep') {
    const chars = headline.split('');
    content = (
      <div style={{ ...baseTitleStyle }}>
        {chars.map((ch, idx) => {
          const start = 4 + idx * 2;
          const p = interpolate(frame, [start, start + 16], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: APPLE_EASE_OUT,
          });
          const settled = p >= 0.999;
          return (
            <span
              key={idx}
              style={{
                display: 'inline-block',
                opacity: settled ? 1 : p,
                transform: settled ? undefined : `translateY(${((1 - p) * 20).toFixed(2)}px)`,
                filter: settled ? undefined : `blur(${((1 - p) * 3).toFixed(2)}px)`,
              }}
            >
              <InkGlyph shadowAlpha={p * p} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
                {ch === ' ' ? '\u00A0' : ch}
              </InkGlyph>
            </span>
          );
        })}
      </div>
    );
  } else if (variant === 'horizonWipe') {
    const p = interpolate(frame, [4, 30], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE,
    });
    const settled = p >= 0.999;
    const stopA = Math.round(p * 125 - 25);
    const stopB = Math.round(p * 125);
    const mask = settled ? undefined : `linear-gradient(90deg, #000 ${stopA}%, transparent ${stopB}%)`;
    content = (
      <div style={{ ...baseTitleStyle, padding: '20px 32px', WebkitMaskImage: mask, maskImage: mask }}>
        <InkGlyph shadowAlpha={settled ? 1 : Math.min(1, p * 1.15)} settled={settled} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
          {headline}
        </InkGlyph>
      </div>
    );
  } else {
    // A8 staggerCascade
    const p1 = interpolate(frame, [4, 24], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE_OUT,
    });
    const p2 = interpolate(frame, [11, 31], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE_OUT,
    });
    const s1 = p1 >= 0.999;
    const s2 = p2 >= 0.999;
    content = (
      <div style={{ ...baseTitleStyle, flexDirection: 'column', gap: 6 }}>
        <div style={{ opacity: s1 ? 1 : p1, transform: s1 ? undefined : `translateY(${((1 - p1) * 24).toFixed(2)}px)`, filter: s1 ? undefined : `blur(${((1 - p1) * 3.5).toFixed(2)}px)` }}>
          <InkGlyph shadowAlpha={p1 * p1} settled={s1} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
            {headline}
          </InkGlyph>
        </div>
        {secondLine && (
          <div style={{ opacity: s2 ? 1 : p2, transform: s2 ? undefined : `translateY(${((1 - p2) * 24).toFixed(2)}px)`, filter: s2 ? undefined : `blur(${((1 - p2) * 3.5).toFixed(2)}px)` }}>
            <InkGlyph shadowAlpha={p2 * p2} settled={s2} emboss={emboss} shadow={shadow} isDarkStage={dark} baseColor={color}>
              {secondLine}
            </InkGlyph>
          </div>
        )}
      </div>
    );
  }

  return (
    <AbsoluteFill
      data-testid="apple-intertitle"
      data-variant={variant}
      data-emboss={emboss}
      data-shadow={shadow}
      style={{
        backgroundColor: bg,
        justifyContent: 'center',
        alignItems: 'center',
        opacity: outOpacity,
      }}
    >
      {content}
    </AbsoluteFill>
  );
};

import React from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';
import { APPLE_EASE_OUT, SHADOW_PRESETS, type ShadowPresetId } from './tokens';

export interface CursorWaypoint {
  /** Frame when cursor arrives at (x, y) */
  frame: number;
  /** X in 1920x1080 stage coordinates */
  x: number;
  /** Y in 1920x1080 stage coordinates */
  y: number;
  /** Cursor glyph */
  kind?: 'arrow' | 'pointer' | 'text';
  /** Trigger crisp tap animation & ripple at this frame */
  click?: boolean;
  /** Optional perpendicular quadratic arc (px) */
  arc?: number;
}

export interface MacCursorProps {
  waypoints: CursorWaypoint[];
  visibleFrom?: number;
  visibleUntil?: number;
  shadowPreset?: ShadowPresetId;
  rippleColor?: string;
}

function evalPosition(frame: number, waypoints: CursorWaypoint[]) {
  if (waypoints.length === 0) {
    return { x: 960, y: 540, kind: 'arrow' as const };
  }
  if (frame <= waypoints[0].frame) {
    return { x: waypoints[0].x, y: waypoints[0].y, kind: waypoints[0].kind ?? 'arrow' };
  }

  for (let i = 1; i < waypoints.length; i++) {
    const prev = waypoints[i - 1];
    const next = waypoints[i];
    if (frame <= next.frame) {
      const span = Math.max(1, next.frame - prev.frame);
      const rawT = (frame - prev.frame) / span;
      const easedT = APPLE_EASE_OUT(Math.min(1, Math.max(0, rawT)));

      const dx = next.x - prev.x;
      const dy = next.y - prev.y;
      const dist = Math.hypot(dx, dy);

      const arcMag = next.arc ?? (dist > 140 ? Math.min(28, dist * 0.06) : 0);
      const nx = dist > 0.001 ? -dy / dist : 0;
      const ny = dist > 0.001 ? dx / dist : 0;
      const arcOffset = Math.sin(easedT * Math.PI) * arcMag;

      return {
        x: prev.x + dx * easedT + nx * arcOffset,
        y: prev.y + dy * easedT + ny * arcOffset,
        kind: rawT > 0.72 ? (next.kind ?? 'arrow') : (prev.kind ?? 'arrow'),
      };
    }
  }

  const last = waypoints[waypoints.length - 1];
  return { x: last.x, y: last.y, kind: last.kind ?? 'arrow' };
}

/**
 * U4: Authentic macOS Cursor with organic bezier path, velocity micro-tilt,
 * zero-overshoot tap compression, and single-light synced drop shadow.
 */
export const MacCursor: React.FC<MacCursorProps> = ({
  waypoints,
  visibleFrom = 0,
  visibleUntil = 99999,
  shadowPreset = 'S1',
  rippleColor = '#0071E3',
}) => {
  const frame = useCurrentFrame();

  const opacityIn = interpolate(frame, [visibleFrom, visibleFrom + 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacityOut = interpolate(frame, [visibleUntil - 14, visibleUntil], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = opacityIn * opacityOut;
  if (opacity <= 0.001) return null;

  const curr = evalPosition(frame, waypoints);
  const prev = evalPosition(Math.max(0, frame - 1), waypoints);
  const vx = curr.x - prev.x;
  const vy = curr.y - prev.y;
  const speed = Math.hypot(vx, vy);
  const tiltDeg = speed < 0.05 ? 0 : Math.max(-9, Math.min(9, vx * 0.45));

  let clickScale = 1;
  const activeRipples: Array<{ key: number; x: number; y: number; progress: number }> = [];

  for (const wp of waypoints) {
    if (!wp.click) continue;
    const dt = frame - wp.frame;
    if (dt >= 0 && dt <= 10) {
      clickScale =
        dt <= 4
          ? interpolate(dt, [0, 4], [1, 0.90])
          : interpolate(dt, [4, 10], [0.90, 1], { easing: Easing.out(Easing.cubic) });
    }
    if (dt >= 0 && dt <= 24) {
      activeRipples.push({ key: wp.frame, x: wp.x, y: wp.y, progress: dt / 24 });
    }
  }

  const showGhost = speed > 9;
  const dropShadow = SHADOW_PRESETS[shadowPreset].cursorDropShadow;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 100, opacity }}>
      {activeRipples.map((r) => {
        const ringScale = interpolate(r.progress, [0, 1], [0.25, 2.3], { easing: Easing.out(Easing.cubic) });
        const ringOpacity = interpolate(r.progress, [0, 0.25, 1], [0.62, 0.42, 0]);
        return (
          <div
            key={r.key}
            style={{
              position: 'absolute',
              left: r.x - 18,
              top: r.y - 18,
              width: 36,
              height: 36,
              borderRadius: '50%',
              border: `2.5px solid ${rippleColor}`,
              backgroundColor: 'rgba(0, 113, 227, 0.14)',
              transform: `scale(${ringScale})`,
              opacity: ringOpacity,
            }}
          />
        );
      })}

      {showGhost && (
        <div
          style={{
            position: 'absolute',
            left: prev.x - 3,
            top: prev.y - 2,
            opacity: Math.min(0.22, speed * 0.011),
            filter: 'blur(1.4px)',
            transform: `rotate(${tiltDeg}deg)`,
            transformOrigin: '4px 3px',
          }}
        >
          <CursorSvg kind={curr.kind} accent={rippleColor} />
        </div>
      )}

      <div
        data-testid="mac-cursor"
        style={{
          position: 'absolute',
          left: curr.x - 3,
          top: curr.y - 2,
          transform: clickScale === 1 && tiltDeg === 0 ? undefined : `scale(${clickScale}) rotate(${tiltDeg}deg)`,
          transformOrigin: '4px 3px',
          filter: dropShadow,
        }}
      >
        <CursorSvg kind={curr.kind} accent={rippleColor} />
      </div>
    </div>
  );
};

const CursorSvg: React.FC<{ kind: 'arrow' | 'pointer' | 'text'; accent: string }> = ({ kind, accent }) => {
  if (kind === 'text') {
    return (
      <svg width="24" height="28" viewBox="0 0 24 28" fill="none">
        <path d="M7 4H17M7 24H17M12 4V24" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M7.5 4H16.5M7.5 24H16.5M12 4V24" stroke="#0F172A" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="30" height="34" viewBox="0 0 26 30" fill="none">
      <path
        d="M3.2 2.4L3.2 23.6L8.4 18.6L12.3 26.8L15.7 25.2L11.8 17.0L18.8 17.0L3.2 2.4Z"
        fill="#0B0F19"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {kind === 'pointer' && <circle cx="20.5" cy="7.5" r="3" fill={accent} stroke="#FFFFFF" strokeWidth="1.2" />}
    </svg>
  );
};

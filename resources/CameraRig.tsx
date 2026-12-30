import React from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import { APPLE_EASE, VIDEO_HEIGHT, VIDEO_WIDTH } from './tokens';

export interface CameraKeyframe {
  /** Frame when camera starts moving toward this target */
  frame: number;
  /** Duration in frames to reach exact lock (0 for hard cut) */
  duration: number;
  /** Exact target zoom scale */
  scale: number;
  /** Exact target focus X in 1920x1080 stage coordinates */
  x: number;
  /** Exact target focus Y in 1920x1080 stage coordinates */
  y: number;
}

export interface CameraState {
  scale: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
}

/**
 * Zero-Jitter Deterministic Camera Engine.
 * Finite-frame cubic-bezier(0.4, 0, 0.2, 1) transitions lock to bit-exact constants
 * once `frame >= curr.frame + curr.duration` (0.0000% static-frame pixel jitter).
 */
export function evaluateCamera(
  frame: number,
  keyframes: CameraKeyframe[]
): CameraState {
  if (keyframes.length === 0) {
    return { scale: 1, x: VIDEO_WIDTH / 2, y: VIDEO_HEIGHT / 2, tx: 0, ty: 0 };
  }

  let scale = keyframes[0].scale;
  let x = keyframes[0].x;
  let y = keyframes[0].y;

  for (let i = 1; i < keyframes.length; i++) {
    const prev = keyframes[i - 1];
    const curr = keyframes[i];
    if (frame < curr.frame) break;

    if (curr.duration <= 0 || frame >= curr.frame + curr.duration) {
      scale = curr.scale;
      x = curr.x;
      y = curr.y;
      continue;
    }

    const progress = interpolate(frame, [curr.frame, curr.frame + curr.duration], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: APPLE_EASE,
    });

    scale = prev.scale + (curr.scale - prev.scale) * progress;
    x = prev.x + (curr.x - prev.x) * progress;
    y = prev.y + (curr.y - prev.y) * progress;
  }

  const cx = VIDEO_WIDTH / 2;
  const cy = VIDEO_HEIGHT / 2;
  const tx = Math.round((cx - x) * scale * 100) / 100;
  const ty = Math.round((cy - y) * scale * 100) / 100;

  return { scale, x, y, tx, ty };
}

// ============================================================================
// Named Camera Move Preset Helpers (C1 - C6)
// ============================================================================
export const CameraPresets = {
  /** C1: Smooth hero push-in from wide framing to a focused target */
  heroPushIn: (frame: number, x: number, y: number, scale = 1.46, duration = 36): CameraKeyframe => ({
    frame,
    duration,
    scale,
    x,
    y,
  }),
  /** C2: Pull back to wide base framing (default 1.22x ultra-thin margin) */
  wideRevealPullOut: (frame: number, baseScale = 1.22, duration = 34): CameraKeyframe => ({
    frame,
    duration,
    scale: baseScale,
    x: VIDEO_WIDTH / 2,
    y: VIDEO_HEIGHT / 2,
  }),
  /** C3: Pure horizontal lateral pan keeping Y and scale locked */
  lateralPan: (frame: number, targetX: number, lockedY: number, scale: number, duration = 34): CameraKeyframe => ({
    frame,
    duration,
    scale,
    x: targetX,
    y: lockedY,
  }),
  /** C4: Smooth diagonal glide to another quadrant */
  diagonalGlide: (frame: number, x: number, y: number, scale: number, duration = 38): CameraKeyframe => ({
    frame,
    duration,
    scale,
    x,
    y,
  }),
  /** C5: Vertical focus shift paired with scroll or panel expansion */
  verticalFollow: (frame: number, lockedX: number, targetY: number, scale: number, duration = 32): CameraKeyframe => ({
    frame,
    duration,
    scale,
    x: lockedX,
    y: targetY,
  }),
  /** C6: Hard-cut instant lock (0 duration, 0% jitter) */
  staticLock: (frame: number, x = VIDEO_WIDTH / 2, y = VIDEO_HEIGHT / 2, scale = 1.22): CameraKeyframe => ({
    frame,
    duration: 0,
    scale,
    x,
    y,
  }),
};

interface CameraRigProps {
  keyframes: CameraKeyframe[];
  children: (camera: CameraState) => React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({ keyframes, children }) => {
  const frame = useCurrentFrame();
  const camera = evaluateCamera(frame, keyframes);

  return (
    <div
      data-testid="camera-rig"
      data-scale={camera.scale.toFixed(6)}
      data-tx={camera.tx.toFixed(2)}
      data-ty={camera.ty.toFixed(2)}
      style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}
    >
      {children(camera)}
    </div>
  );
};

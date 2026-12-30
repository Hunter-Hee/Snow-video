# Automated QA Gate & Visual Verification

Stage 2 cannot pass until TypeScript compiles cleanly and [`../scripts/verify-video.mjs`](../scripts/verify-video.mjs) reports `0 FAILED`.

## Project QA Configuration (`qa.config.mjs`)

Create `qa.config.mjs` at the video project root before running `verify-video.mjs`:

```js
export default {
  compositionId: 'ProductDemo',
  entryPoint: 'src/index.ts',
  expectedStageBg: [229, 229, 234], // RGB of selected stage color (e.g. #E5E5EA)
  expectedLightDir: 'down-right',   // 'down-right' (S1/S2/S4) or 'down' (S3)
  expectedFramingMinAreaPct: 86,    // 86 for F2 (1.22x), 55 for F1 (1.00x), 98 for F3 (1.30x)
  requiredFonts: ['SF Pro Display', 'SF Pro Text'],
  holdFramePairs: [
    // [frameA, frameB, label] — consecutive or spaced frames during pure static holds
    [45, 46, 'Opening intertitle hold'],
    [140, 141, 'Scene 1 initial hold'],
  ],
  intertitleRiseFrames: [
    // Frames mid-reveal (e.g. ~14 frames into each intertitle) to verify zero hard clip line
    { frame: 14, label: 'Opening intertitle rise' },
  ],
  singleRowToolbars: [
    // Optional: { frame, selector } — verifies all direct children stay on one horizontal row
  ],
  cursorHits: [
    // { frame, x, y, testId, label } — verifies cursor lands inside target element bounding box
  ],
  windowVisibleFrame: 140,
  outputMp4Path: 'out/product-demo-1080p60.mp4',
};
```

## Mandatory Assertions Checked by `verify-video.mjs`

1. **Source invariants**: Zero `Easing.back`, zero camera shake, intertitle headlines free of trailing punctuation and URLs.
2. **Genuine font load**: Every family in `requiredFonts` is verified loaded in `document.fonts`.
3. **Stage backdrop accuracy**: Top-left corner canvas pixels match `expectedStageBg` within `<= 2` RGB units.
4. **Zero-jitter static holds**: Every pair in `holdFramePairs` has `0.0000%` changed pixels (`maxRGBDelta === 0`).
5. **Zero intertitle shadow clip**: At every `intertitleRiseFrames` entry, no ancestor of `[data-testid="apple-intertitle"]` applies `clipPath` or `overflow: hidden` that slices downward shadows, and canvas pixels below text have no hard horizontal edge step.
6. **Single-light shadow consistency**: Parsed `textShadow` / `boxShadow` offsets match `expectedLightDir` across intertitles and `MacWindow`.
7. **Framing compliance**: At `windowVisibleFrame`, `[data-testid="mac-window"]` rendered area meets `expectedFramingMinAreaPct`.
8. **Single-row toolbar & zero horizontal overflow**: Optional `singleRowToolbars` stay on one line (`maxCyDiff <= 4px`), and code/panel boxes have `scrollWidth <= clientWidth + 2`.
9. **Cursor hit accuracy**: Every `cursorHits` coordinate `(x, y)` (projected through active camera transform) lies inside the rendered bounding box of `[data-testid="<testId>"]`.
10. **MP4 verification (`--check-mp4`)**: Output MP4 exists, size `> 500 KB`, valid ISO MP4 header (`ftyp`).

## Mandatory Visual & Audio Spot-Check

- After `verify-video.mjs` turns green, inspect keyframe PNGs in `out/qa/` directly.
- After Stage 3 renders the MP4, inspect sampled frames and the audio track of the final MP4 before delivering.

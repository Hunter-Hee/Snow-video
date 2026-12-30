# Design System — 9 Reusable Pillars

Exact numeric CSS/TypeScript constants live in [`../resources/tokens.ts`](../resources/tokens.ts) (single source of truth). Visual specimens for every pillar live in [`../examples/CATALOG.md`](../examples/CATALOG.md).

## 1. Typography & Language Fallback (`SF Pro`)

- **Default language**: 100% English across intertitles and UI chrome so `SF Pro Display` and `SF Pro Text` render with native kerning.
- **Optical split**: `SF Pro Display` for sizes `>= 20px` (Keynote hero `76px`, weight `600`, tracking `-0.028em`, ~7.0% of 1080p height); `SF Pro Text` for sizes `<= 19px`.
- **Fallback table** (activate only when the user explicitly requests a non-English video):
  - Chinese: system `PingFang SC` if installed, else `MiSans` Semibold (`600`) via `setup-fonts.mjs --lang zh`
  - Japanese / Korean: `Noto Sans JP` / `Noto Sans KR`
  - Code / IDs / XML: `SF Mono`, `JetBrains Mono`, `Consolas`
- Always wait on `FontFace` load via `useSnowFonts()` before frame capture.

## 2. Concentric Border Radius

Follow $\text{Outer Radius} = \text{Inner Radius} + \text{Padding}$:
- `window`: `20px` | `panel`: `14px` | `card`: `12px` | `control`: `10px` | `box`: `6px` | `chip`: `4px` | `pill`: `9999px`.

## 3. 8pt Grid & Camera Framing Presets

- Lock padding, gaps, and bar heights to the 4pt/8pt ladder (`4 / 8 / 12 / 16 / 20 / 24 / 32 / 48px`).
- **Framing presets** (offer 2–3 in Stage 1 visual proposals):
  - `F1` Classic Margin: `1.00×` (~61% screen area, generous stage breathing room)
  - `F2` Ultra-Thin Margin (**default**): `1.22×` (~91% screen area, retains macOS corners + directional shadow)
  - `F3` Edge-to-Edge Full: `1.30×` (100% canvas fill for ultra-dense interfaces)
- Keep sufficient bottom margin inside scrollable views so next-section headings never peek half-clipped at the bottom edge of the initial viewport.

## 4. Zero-Jitter Animation Library (23 Presets)

All motion uses finite-duration deterministic curves (`APPLE_EASE` / `APPLE_EASE_OUT`) that lock to exact constants once settled. Never use camera shake, `Easing.back` overshoot, or infinite asymptotic spring tails.

- **Intertitle Reveals (`A1–A8`, 60fps, ~1.05–1.1s pure static hold, zero `clipPath` around shadows)**:
  - `A1 softRise` (**default**): word-staggered soft rise + blur-to-sharp
  - `A2 trackingLock`: wide tracking (`+0.11em`) snaps into `-0.028em`
  - `A3 splitMerge`: left/right words glide inward to center lock
  - `A4 scaleFocus`: `1.16× → 1.00×` optical focus lock
  - `A5 blurDissolve`: stationary optical bokeh dissolve (`15px → 0`)
  - `A6 letterSweep`: per-character wave lift for 1–2 punchy words
  - `A7 horizonWipe`: soft-edge horizontal gradient mask sweep
  - `A8 staggerCascade`: two-line staggered rise for value + outcome pairs
- **Intertitle copy rules**: 2–4 strong words, zero trailing periods/commas/dashes, zero URLs, zero repetitive brand-name filler.
- **Camera Moves (`C1–C6`)**: `C1 heroPushIn`, `C2 wideRevealPullOut`, `C3 lateralPan`, `C4 diagonalGlide`, `C5 verticalFollow`, `C6 staticLock`.
- **Transitions & Micro-Interactions (`U1–U9`)**: `U1 hardCut` (default between intertitles and live UI), `U2 softCrossfade` (8f), `U3 windowGlideIn`, `U4 cursorBezierTap`, `U5 accordionExpand`, `U6 frostedToast`, `U7 typingInput`, `U8 donutProgress`, `U9 spotlightCallout`.
- **Interactive SFX**: pair `whoosh.wav` (window/camera glide), `click.wav` (cursor click & typing), `toggle.wav` (expand/switch/callout), `success.wav` (toast completion).

## 5. Frosted Glass & Vibrancy

Use `backdrop-filter: blur(20px) saturate(180%)` with a `1px` top inset specular edge (`GLASS_LIGHT` on light chrome, `GLASS_DARK` on dark chrome) for macOS titlebars, sticky bars, and toast overlays.

## 6. AppKit Opacity Hierarchy

- Light surfaces (`rgba(0,0,0,α)`): Primary `0.85` · Secondary `0.50` · Tertiary `0.26` · Quaternary border `0.10`.
- Dark surfaces (`rgba(255,255,255,α)`): Primary `0.92` · Secondary `0.55` · Tertiary `0.28` · Quaternary border `0.12`.

## 7. Directional Shadows (`S1–S4`, Single-Light Rule)

Every element in a video (window, intertitle, toast, cursor) shares one light source preset:
- `S1` **Tight Studio 114° (default)**: Top-Left key light → tight Down-Right cast (`dx:dy ≈ 0.42`), negative box-shadow spread, zero upward smudge; ideal for `F2` (`1.22×`).
- `S2` Elevated Float 114°: deeper soft Down-Right shadow; ideal for `F1` (`1.00×`).
- `S3` Overhead 90°: symmetric downward drop (`dx = 0`) with negative spread.
- `S4` Crisp Contact Only: ultra-tight short drop for minimal/dense layouts.

## 8. Surface Emboss & Ink Finish (`E1 / E2 / E3 / E5`)

Isolated from outer cast shadow so either can be swapped independently:
- `E1` **Optical Ink (default)**: uniform vertical top-lit obsidian/silver ink gradient; zero shimmer in motion.
- `E2` Subtle Letterpress (Deboss): paper-pressed highlight lip; activates **only when settled** (`settled === true`) to eliminate dynamic bevel flicker.
- `E3` Crisp Emboss (Raised Bevel): fine top-left highlight + bottom-right cut; activates **only when settled**.
- `E5` Brushed Titanium: diagonal multi-stop metallic gradient; zero shimmer in motion.

## 9. Controlled Color Pools & Contrast Guardrail

Select stage and intertitle colors strictly from these vetted pools; preserve the target product's own real brand and semantic colors 1:1 inside `MacWindow`.

- **Stage Backgrounds (9)**: `BG-1 #FFFFFF` · `BG-2 #F5F5F7` · `BG-3 #EAE6DF` · `BG-4 #E5E5EA` (**light default**) · `BG-5 #D6D8DF` · `BG-6 #8E8E93` · `BG-7 #3A3A3C` · `BG-8 #1C1C1E` (**dark default**) · `BG-9 #000000`.
- **Intertitle Inks (7)**: `TX-1 #000000` (**light default**) · `TX-2 #1D1D1F` · `TX-3 #3A3A3C` · `TX-4 #8E8E93` (secondary only) · `TX-5 #F5F5F7` (**dark default**) · `TX-6 #FFFFFF` · `TX-7 #0071E3` (optional single keyword accent).
- **Recommended Pairings (`P1–P9`)**:
  - Light/Mid: `P1 #E5E5EA × #000000` (default) · `P2 #F5F5F7 × #1D1D1F` · `P3 #FFFFFF × #1D1D1F` · `P4 #EAE6DF × #1D1D1F` · `P5 #D6D8DF × #000000` · `P6 #8E8E93 × #FFFFFF`
  - Dark: `P7 #3A3A3C × #FFFFFF` · `P8 #1C1C1E × #F5F5F7` (dark default) · `P9 #000000 × #FFFFFF`
- Reject low-contrast combinations (`< 7:1` for primary body/titles, except `#8E8E93 × #FFFFFF` large display hero `>= 76px`).

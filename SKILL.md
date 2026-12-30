---
name: snow-video
description: Build Apple-Keynote-grade 1080p 60fps macOS product demo videos for PC/Web software from reusable zero-jitter Remotion primitives and an automated pixel QA gate.
disable-model-invocation: true
---

Produce a 1080p 60fps macOS-style software demo video in three sequential stages. Every motion uses the finite-duration `zero-jitter` engine in `resources/`; every shadow obeys a `single-light` direction; every product screen stays `grounded` in real captured UI.

Browse visual specimens in [`examples/CATALOG.md`](examples/CATALOG.md) and [`examples/snow-video-presets-showcase-60fps.mp4`](examples/snow-video-presets-showcase-60fps.mp4) whenever inspecting presets or orienting the user.

## Stage 1 — Ground & Propose (Stop for Approval)

1. **Capture real product UI**: Read [`references/ui-capture.md`](references/ui-capture.md) and run the branch matching the user's input (live URL, local source repo, or design mockups/screenshots). Record real layout proportions, exact brand/semantic colors, typography, and real interactive state transitions. Anonymize private tenant or personal names before scripting.
2. **Select visual presets**: Read [`references/design-system.md`](references/design-system.md). Choose 3–4 legal, high-contrast visual combinations from the controlled token pools (`P1–P9` stage/ink pairings, `F1–F3` framing, `E1/E2/E3/E5` emboss, `S1–S4` shadows). Keep English (`SF Pro Display / Text`) as default unless the user explicitly specifies another language.
3. **Draft storyboard & render visual proposal**:
   - Write a concise English storyboard (~20–35s): short, punctuation-free, URL-free intertitles with ~1.1s pure static hold, alternating via clean `hardCut` with unhurried real UI walkthroughs.
   - Render real PNG pairing previews of the target product using [`scripts/render-proposal.mjs`](scripts/render-proposal.mjs) and present them with the storyboard.
4. **Completion criterion (hard gate)**: Stop here. Proceed to Stage 2 only after the user approves the storyboard and picks the stage pairing, framing, emboss, shadow, and language.

## Stage 2 — Assemble & Pass QA Gate

1. **Scaffold project & copy reusable kit**:
   - Create or enter the video project workspace (`remotion`, `@remotion/bundler`, `@remotion/renderer`, `react`, `lucide-react`, `typescript`).
   - Copy all files from [`resources/`](resources/) into `src/snow/` verbatim as the single source of motion, window, cursor, intertitle, and micro-interaction primitives.
   - Run [`scripts/setup-fonts.mjs`](scripts/setup-fonts.mjs) (reuses `~/.agents/assets/snow-video-fonts/` cache; pass `--lang zh` only when Chinese is requested) and [`scripts/generate-sfx.mjs`](scripts/generate-sfx.mjs) to populate `public/fonts/` and `public/sfx/`.
2. **Build grounded scenes & timeline**:
   - Reconstruct product views 1:1 inside `MacWindow` (`mode="safari"` for Web/SaaS or `mode="desktop"` for native desktop apps), preserving the real product's internal brand and semantic colors.
   - Compose scenes with `CameraRig` (`C1–C6`), `AppleIntertitle` (`A1–A8`), `MacCursor` (`U4`), `MicroFX` (`U1–U9`), and synchronized SFX cues (`whoosh.wav`, `click.wav`, `toggle.wav`, `success.wav`).
   - Add explicit cursor rest waypoints and locked static-hold camera keyframes during every reading pause.
3. **Run the automated QA gate**:
   - Read [`references/qa-gate.md`](references/qa-gate.md), configure `qa.config.mjs` with the project's static-hold frame pairs, intertitle rise frames, and cursor target test IDs.
   - Run `npx tsc --noEmit` and [`scripts/verify-video.mjs`](scripts/verify-video.mjs). Fix every failing assertion until the suite turns `green` (`0 FAILED`).
   - Visually inspect rendered QA stills in `out/qa/` to confirm typography, layout fidelity, and margins.
4. **Completion criterion**: Typecheck exits 0, every QA assertion passes (`0.0000%` static hold diff, fonts loaded, single-light shadow compliance, zero intertitle clip line, 100% cursor hit accuracy, framing compliance), and keyframe stills pass visual inspection.

## Stage 3 — Render & Verify Delivery

1. **Render 1080p 60fps MP4**: Run [`scripts/render-video.mjs`](scripts/render-video.mjs) (`h264`, `yuv420p`, `crf=16`, `60fps`). On Windows, if bundled `ffmpeg.exe` exits with `0xC0000005` inside an AppContainer sandbox, run the single render script outside the sandbox.
2. **Verify final MP4**: Re-run [`scripts/verify-video.mjs`](scripts/verify-video.mjs) with `--check-mp4`, then inspect sampled frames and audio of the finished MP4 before presenting clickable file links to the user.
3. **Completion criterion**: MP4 exists, passes `--check-mp4`, visual frames and SFX audio verify cleanly, and deliverable links are reported concisely.

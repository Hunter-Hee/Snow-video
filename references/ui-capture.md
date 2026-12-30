# Product UI Capture Branches (1:1 Fidelity)

Always ground every scene in verified UI evidence before designing scenes. Choose the branch matching the user's input.

## Branch 1 — Live URL

1. Open the target URL in a live browser (delegating to the browser subagent or inspecting rendered pages directly).
2. Capture full-viewport screenshots of every screen involved in the demo flow, including interactive states (dropdown open, row expanded, toggle switched, diff/mode switched, toast triggered).
3. Extract computed CSS and DOM geometry:
   - Header structure (presence or absence of brand logo, exact tab labels, right-side workspace/user cluster).
   - Multi-column widths, panel borders, card backgrounds, button pill shapes, and exact hex colors for brand actions and semantic badges (e.g. diff red/green, status pills, charts).
   - Exact behavior of mode switches (verify what actually changes in the DOM — never assume a mode displays raw code or tags without clicking it live).
4. Save key reference screenshots for Stage 1 visual proposals and Stage 2 visual comparison.

## Branch 2 — Local Frontend Source Repo

1. Locate the route/page components and CSS/Tailwind theme files for each screen in the demo flow.
2. Read exact color tokens, spacing, font sizes, column proportions, and conditional state logic directly from source.
3. If a local dev server can run, capture screenshots of the live rendered routes for Stage 1 pairing previews; otherwise render a clean static snapshot of the target layout.

## Branch 3 — Design Mockups / Screenshots Only

1. Inspect every supplied image at high resolution.
2. Measure column ratios, toolbar row count (avoid wrapping a single-row toolbar onto two rows), card padding, border styles, and exact sampled hex colors.
3. Note any ambiguous interactive state (e.g. what happens after clicking a primary CTA) and confirm it explicitly in the Stage 1 storyboard before building.

## Fidelity & Privacy Invariants

- **1:1 structural fidelity**: Keep the product's real layout hierarchy, navigation count, and visual identity intact. Refine typography clarity, alignment, and micro-spacing without redesigning the product into a different app.
- **Data anonymization**: Replace private tenant names, real customer/employee emails, and confidential records with realistic domain-appropriate sample data before rendering.
- **Internal brand color boundary**: Keep the product's real internal palette untouched inside `MacWindow`; apply `snow-video` stage colors strictly to the outer backdrop, intertitles, and macOS chrome.

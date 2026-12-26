# PyStudio — Design & Motion System

## Visual Identity

Warm, sharp, editorial learning studio balancing a bright paper canvas for reading and visual stories with a focused dark-slate studio for coding and tracing.

- **Paper Canvas (Left / Popups)**: `#FAF7F2` background, `#FFFFFF` elevated card, `#F3EEE6` soft surface, `#E7E2D9` hairline border, `#1C1917` primary ink, `#57534E` muted body text.
- **Studio Canvas (Right / Code)**: `#0F172A` background, `#1E293B` surface, `#334155` hairline border, `#070B14` console output.
- **Semantic Accents** (always paired with clear labels or icons):
  - Terracotta Amber `#B45309` — conceptual stage, active focus, hints, interactive labels.
  - Sage Green `#15803D` — real Python engine, verified outputs, completion.
  - Muted Rose `#BE123C` — errors, safety warnings, common mistakes.
  - Sky `#0284C7` — secondary data flow and inspection accents.

## Typography

- **Display Headings**: `Fraunces` (SemiBold 600, `text-wrap: balance`).
- **Body & Controls**: `Plus Jakarta Sans` (400 / 500 / 600 / 700), scaled cleanly via projector `A- / A / A+` zoom.
- **Code & Numeric Tables**: `JetBrains Mono` with ligatures **explicitly disabled** (`font-variant-ligatures: none`) so `==`, `!=`, `<=`, `>=`, `//`, and `**` remain unmistakable, plus `tabular-nums` in tables, counters, and steppers.

## UI Discipline

- Clean unboxed metadata using typographic separators (`·`) rather than static pill sandwiches.
- Single-level card elevation with crisp hairline borders; avoid nested bordered boxes or thick colored left stripes.
- Single-line non-wrapping header controls (`whitespace-nowrap shrink-0`).
- Support desktop projector presets: **Explain** (full left), **Split** (25/75, 35/65, 50/50, 65/35, 75/25 + drag handle), and **Code** (full right), with independent scrolling and preserved drafts.

## Animated Concept Explorer

- Large desktop modal (~92–95% viewport width, max `1320px`) split into **Animated Stage** (~58% left) and **Explanation + Code Sync** (~42% right), with a fixed bottom playback bar (Restart, Prev, Play/Pause, Next, Replay, Speed, Step progress, Fullscreen Expand, Reading View, Run in Live Python).
- **Purposeful Physical Motion**: Every movement teaches—objects enter containers with gravity, easing, anticipation, slight rotation, squash/stretch, soft shadows, glass reflections, animated connector arrows, unfolding labels, and live numeric transitions.
- **Performance & Accessibility**: Prefer SVG + GSAP transform-based timelines, pause hidden scenes, isolate popup keyboard navigation (`ArrowLeft`/`ArrowRight`, `Space`, `Escape`), provide accessible labels and descriptions, and honor `prefers-reduced-motion` with crisp step-state transitions.

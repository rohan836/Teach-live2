# PyStudio — Project Instructions

PyStudio is an interactive 16:9 Python learning studio built with React, TypeScript, Vite, Tailwind CSS v4, GSAP + SVG animations, and in-browser CPython 3.12 (Pyodide).

See [DESIGN.md](./DESIGN.md) for visual identity, palette, typography, layout presets, and animation principles.

## Core Educational Standard

- **One Concept, One Story, One State, One Example**: Every glossary concept and lesson must connect its opening question, analogy, animated illustration, conversational explanation, Python code, expected output, common mistake, and quick check to the exact same scenario. Never switch analogies mid-explanation.
- **Plain Spoken English**: Assume zero prior programming experience. Start with curiosity before introducing jargon. Organize depth progressively: Level 1 (In Simple Words), Level 2 (Let's Understand Why), Level 3 (Behind the Scenes).
- **Show, Don't Just Tell**: Explain abstract programming ideas through interactive SVG + GSAP demonstrations where objects move, labels attach, values update, and expressions evaluate step by step from a single source-of-truth state.
- **Zero Restricted Names**: Never mention educator names, institutions, or teaching methodologies in visible UI copy (no Feynman, Malan, Harvard, Stanford, professor, classroom, lecture, teacher, student).

## Python Accuracy Rules

- Floor division (`//`) rounds toward **negative infinity** (`-7 // 2 == -4`), not simple decimal truncation (`int(-7 / 2) == -3`).
- Indentation requires **consistent spacing per block**; 4 spaces is the standard convention, never mix tabs and spaces.
- Programs execute top-to-bottom **by default** unless conditions, loops, or function calls redirect control flow.
- Distinguish physical analogies (jars, boxes, envelopes) from real Python memory behavior (name labels referencing objects).
- Standalone examples must execute cleanly with meaningful output. Intentionally broken examples must be labeled deliberate and offer a working repair.
- Clearly distinguish Conceptual Visual Stages from Real Python Engine execution (Pyodide v0.27.7). Never fabricate Python output.

## Architecture & Protection

- Preserve all 12 lessons, 14 reference tables, 6 confusion cards, 89 glossary concepts, mini-projects, practice checks, Live Python with `sys.settrace`, Print Tables PDF output, and 1–40 Quick Spinner.
- Keep `src/types.ts` strongly typed, pure logic decoupled, and animation lifecycles cleaned up via `gsap.context()`.
- Respect `prefers-reduced-motion`, keep popup keyboard handlers isolated from the underlying lesson, and avoid background animations when hidden.
- Projector-first layout: support Explain, Split (25/75, 35/65, 50/50, 65/35, 75/25 + drag handle), and Code modes while preserving Python drafts and scroll positions.

## Verification

Before completing changes, run unit tests (`npx --yes tsx --test src/utils/logic.test.ts`), `npm run lint`, and `npm run build`, and visually inspect key desktop, projector, and mobile viewports in a real browser.

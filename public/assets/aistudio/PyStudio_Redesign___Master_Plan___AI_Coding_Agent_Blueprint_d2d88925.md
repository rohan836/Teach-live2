# PyStudio v2 — Master Redesign Plan & AI Coding Agent Blueprint

> **Purpose:** This document is a complete architectural, curriculum, UX, and content blueprint for rebuilding the self-contained 16:9 interactive HTML Python learning studio. It is written so that either we (once you approve) or any AI coding agent can build the entire application accurately from start to finish without guessing.

---

## 1. Honest Diagnosis: Why v1 Felt Shallow

Looking critically at the current `index.html`:

1. **Wrong starting point:** It opens directly on "Making Masala Chai" instead of a clear, recognizable Python curriculum (`How Python Works`, `Output`, `Variables`, `Data Types`, `Operators`, etc.).
2. **Missing structured reference tables:** There are no proper visual tables explaining Arithmetic (`+`, `-`, `*`, `/`, `//`, `%`, `**`), Assignment (`=`, `+=`, `-=`), Comparison (`==`, `!=`, `<`, `>`, `<=`, `>=`), Logical (`and`, `or`, `not`), Built-in Functions, Special Symbols, or Naming Rules side by side.
3. **Too much "toy demo", too little foundational clarity:** A concept needs to be explained cleanly *first* ("Basically, `print()` just puts text on the screen. That's it.") before launching a mini-project around it.
4. **Incomplete clickability:** Clicking only works inside the single `Click-Every-Word` code view — plain explanation words like *interpreter*, *bytecode*, *memory*, *operand*, *expression*, *concatenation*, *iteration*, *scope*, and *casting* aren't clickable anywhere else.
5. **Tone & naming mismatches:** The current page explicitly says terms like *"Feynman"*, *"Teacher"*, *"Student"*, *"David Malan"*, and *"Class"*. The *methods* should stay — the **labels must disappear**.

---

## 2. Research Takeaways: How Top Coding Platforms Teach Beginners Effectively

Insights distilled from **Programiz**, **W3Schools**, **Coddy**, **FutureCoder**, **Python Tutor**, **CS50P**, and **friendly-traceback**:

| Platform | Best Teaching Idea | How We Bring It Into Our 16:9 Live Page |
| :--- | :--- | :--- |
| **Programiz & W3Schools** | Clean, scannable reference tables mapping every symbol/operator/type to its meaning + instant runnable example. | Add **Interactive Reference Tables** inside every matching lesson *and* inside a searchable Master Cheat Sheet drawer. Plus live sliders that recalculate table outputs in real time! |
| **Coddy** | Tiny bite-sized steps mixing plain explanation → fill-in-the-blank → mini-project under each topic (e.g., Bill Split Calculator *inside* Basic I/O & Operators). | Keep **standard curriculum names on the outside** and place a **different short everyday mini-project inside each lesson**. |
| **FutureCoder** | Conversational down-to-earth tone, **Parsons Problems** (reorder shuffled blocks when stuck), **Solution Breadcrumbs** (gradual hints instead of jumping straight to the answer), and **friendly error explanations**. | Include progressive hints (`Hint 1 → Hint 2 → Reorder Blocks → Reveal`), warm spoken English, and a **Plain-English Error Translator** right under real Python errors. |
| **Python Tutor** | Running *real* code and stepping backward/forward while watching execution lines, local frames, memory objects, and printed output update simultaneously. | Use Pyodide's built-in Python `sys.settrace` to record **real step-by-step execution snapshots** of user-edited code (clearly labeled separate from conceptual story diagrams). |
| **CS50P** | Clear progressive roadmap starting from Output & Functions/Variables → Conditionals → Loops, using concrete physical analogies (labeled boxes, step-by-step everyday recipes). | Teach **Variables as labeled boxes**, **Functions as reusable machines**, and **Input as sealed text envelopes** — purely using the analogy without ever naming the lecturer. |
| **friendly-traceback** | Raw tracebacks scare beginners; pairing raw errors with one calm "What happened + How to fix it" card builds confidence fast. | Build a lightweight JS error translator covering `SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ValueError`, and `ZeroDivisionError`. |

---

## 3. Strict Voice, Tone & Naming Rules (Mandatory for the Builder)

1. **Normal, Warm, Spoken English**
   - Write like a calm friend explaining something across a table — **not** like a formal grammar textbook.
   - *Avoid:* "The assignment operator binds the evaluated right-hand operand identifier within the local namespace."
   - *Use:* "Basically, `=` takes whatever is on the right side and puts it inside the box on the left. That's it. You only need to remember that — it does **not** ask whether two things are equal."
   - **No forced word-count limit:** Give 1 short sentence when a concept is simple, or a clear short paragraph + real-life example when it genuinely needs room to breathe.

2. **Forbidden Words in Visible UI Copy**
   - **NEVER display these words anywhere in the visible page:** `Feynman`, `David Malan`, `Malan`, `Harvard`, `Stanford`, `teacher`, `student`, `classroom`, `professor`, `lecture`.
   - Keep the *techniques* (plain first-principles clarity, everyday analogies, labeled box diagrams, interactive step demos, quick group polling).
   - Rename neutral controls cleanly:
     - *"Class Spotlight Picker"* → **"Random Pick (1–40)"** or **"Quick Spinner"**
     - *"Teacher Cue"* → **"Try This Demo"** / **"Discussion Prompt"**
     - *"Feynman Index"* → **"Word & Symbol Guide"**
     - *"Class Poll Quiz"* → **"Quick Vote Quiz"**

3. **Standard Curriculum Names Outside, Distinct Projects Inside**
   - The menu and top header must show clean, standard Python topic names (`Output`, `Variables`, `Data Types`, `Operators`, etc.) — **never** start the whole app titled *"Chai"*.
   - Making Masala Chai becomes **one dedicated mini-project inside Lesson 1** (`How Python Works & Sequencing`), while every other lesson gets its own distinct, relatable mini-project!

4. **Honesty Between Visualization and Real Python**
   - Clearly badge **Conceptual Visual Stage** (animated diagrams / analogies) vs. **Real Python Engine** (actual CPython 3.12 running via Pyodide WebAssembly).

---

## 4. Complete Curriculum Blueprint (3 Modules, 12 Lessons + 12 Unique Mini-Projects)

> There is **no artificial 5-project limit**. Every single concept gets plain explanation → interactive reference table → clickable examples → its own mini-project → quick checks → live Python editor.

### Module 1 — Python Fundamentals

| # | Curriculum Title (Shown in Menu) | Core Tables & Concepts Covered | Mini-Project Inside the Lesson |
| :-: | :--- | :--- | :--- |
| **1** | **How Python Works** | What a program is, sequence/order, algorithm, source code → lexer → parser → bytecode → **interpreter**, basic errors (logic vs. syntax). | **Make Masala Chai (Order Matters)** — arrange steps safely; turning heat on with an empty pan triggers live dry-pan smoke! |
| **2** | **Output (`print()`) & Comments** | `print()` basics, `sep`, `end`, `\n` newline, `#` comments, matching quotes `' '` vs `" "`, capitalization sensitivity. | **Welcome Poster & Movie Ticket** — build a clean multi-line ticket printout. |
| **3** | **Variables** | What a variable is (labeled box), `=` assignment (right → left), reassigning/updating (`x = x + 1`), **Valid vs. Invalid Naming Rules table**, snake_case, box view vs. memory-arrow view. | **Digital ID Badge Builder** — create and update name, age, and city boxes live on screen. |
| **4** | **Data Types** | Full **Data Types table**: `int`, `float`, `str`, `bool`, `None` (+ brief preview note on `list`), checking with `type()`, why `"5"` is not `5`, Unicode text basics. | **Grocery Tag Inspector** — classify real-world items and watch `type()` label each card. |
| **5** | **Operators — Math & Assignment** | Full **Arithmetic table** (`+`, `-`, `*`, `/`, `//`, `%`, `**`), **Assignment shortcuts table** (`=`, `+=`, `-=`, `*=`, `/=`, `//=`, `%=`, `**=`), **Order of Precedence table** (BODMAS/PEMDAS), `+` and `*` on strings! | **Canteen Bill & Remainder Splitter** — split ₹ total across friends using `/`, `//`, and `%` live sliders. |
| **6** | **Input & Type Conversion** | `input()` always returning `str` (sealed envelope visual), **Conversion table** (`int()`, `float()`, `str()`, `bool()`), safe f-strings `f"{var}"`, why `int("abc")` raises `ValueError`. | **Bill Split & Age Calculator** — take real typed `input()`, unpack it, and compute totals. |

### Module 2 — Control Flow

| # | Curriculum Title (Shown in Menu) | Core Tables & Concepts Covered | Mini-Project Inside the Lesson |
| :-: | :--- | :--- | :--- |
| **7** | **Comparison & Logical Operators** | Full **Comparison table** (`==`, `!=`, `<`, `>`, `<=`, `>=`) + **`=` vs `==` side-by-side card**, **Logical table** (`and`, `or`, `not`), **Interactive Truth Table**, short-circuit note. | **Theme Park / Exam Eligibility Gate** — flip live sliders & toggles to watch `and`/`or`/`not` unlock the gate. |
| **8** | **Conditions (`if`, `elif`, `else`)** | Branching railway track visual, colons `:`, 4-space indentation, **one-winner ladder** (`if/elif/else`) vs. separate `if` checks, nested `if` basics. | **Smart Traffic Light & Grade Checker** — enter any score/color and trace which track lights up. |
| **9** | **`for` Loops & `range()`** | Repeating without copy-pasting, loop variable stepping through items, **3 forms of `range()` table** (`range(stop)`, `range(start, stop)`, `range(start, stop, step)`), why `stop` is excluded. | **Multiplication Table & Countdown** — animate each lap updating the counter and total. |
| **10** | **`while` Loops & Loop Control** | Condition-checked repetition, infinite loop danger & safety, **`for` vs `while` comparison table**, `break`, `continue`, `pass`. | **ATM PIN Retry & Kettle Thermostat** — keep heating until `temp >= 100`, or lock out after 3 wrong PINs. |

### Module 3 — Functions & Structure

| # | Curriculum Title (Shown in Menu) | Core Tables & Concepts Covered | Mini-Project Inside the Lesson |
| :-: | :--- | :--- | :--- |
| **11** | **Functions (`def`, Parameters & Arguments)** | Defining vs. calling, why we reuse code (DRY), **Parameter vs. Argument comparison table**, positional vs. default values, reusable **Built-in Functions directory table**. | **Custom Drink Vending Machine** — feed different `(drink, cups, sugar)` inputs into one machine! |
| **12** | **Return Values, Indentation & Scope** | `return` vs `print()` **comparison card**, returning multiple ideas / `None`, local room vs. global shelf (scope frames), live call-stack stepping. | **Mini Quiz Score & Bonus Engine** — pass scores into a helper function and catch the returned badge! |

### Always-Accessible Reference Section (Inside 3-Bar Menu)
- **All Tables Hub:** Jump directly to Operators, Data Types, Built-in Functions, Symbols, Naming Rules, Precedence, or Errors from anywhere.
- **Word & Symbol Dictionary:** Searchable list of every single clickable programming term.
- **Quick Reference Errors Guide:** Visual cheat-sheet of the 6 beginner errors and how to fix each in 5 seconds.

---

## 5. Exact Specifications for All Reference Tables

Every reference table inside the app uses a clean, projector-readable structure with **filter pills**, **subtle hover highlights**, **clickable terms**, and an optional **"Try Live →"** button that loads that exact example into the Python editor:

### Standard Table Columns
`Symbol / Name` | `Plain Name` | `What It Does (Simple)` | `Everyday Analogy` | `Example → Output` | `Watch Out For`

### Required Tables to Implement Completely
1. **Arithmetic Operators:** `+`, `-`, `*`, `/`, `//`, `%`, `**` (note: `+` also glues strings, `*` repeats strings; `/` always returns `float`).
2. **Assignment Operators:** `=`, `+=`, `-=`, `*=`, `/=`, `//=`, `%=`, `**=` (always show expanded equivalent, e.g., `x += 3` means `x = x + 3`).
3. **Comparison Operators:** `==`, `!=`, `<`, `>`, `<=`, `>=` (explicitly emphasize: **always outputs `True` or `False`**).
4. **Logical Operators + Truth Table:** `and`, `or`, `not` (interactive toggle boxes for `A` and `B` so clicking flips `True`/`False` across the entire table!).
5. **Operator Precedence (Order Python Solves Math):** `()` → `**` → `*`, `/`, `//`, `%` → `+`, `-` → Comparisons (`==`, `<`, `>`) → `not` → `and` → `or`.
6. **Data Types:** `int`, `float`, `str`, `bool`, `None` (+ preview mention of `list`, `tuple`, `dict`).
7. **Built-in Functions:** `print()`, `input()`, `int()`, `float()`, `str()`, `bool()`, `type()`, `len()`, `range()`, `abs()`, `round()`, `min()`, `max()`, `sum()`.
8. **Special Symbols & Syntax Characters:** `()`, `[]`, `{}`, `:`, `,`, `#`, `' '`/`" "`, `\n`, `\t`, `f"..."`, `4 leading spaces` (indentation), `_` (underscore in names), `.` (dot operator preview).
9. **Variable Naming Rules (Valid vs. Invalid Side-by-Side):** `user_age` ✅ vs `user age` ❌, `score2` ✅ vs `2score` ❌, `total_bill` ✅ vs `for` ❌, case sensitivity (`name` ≠ `Name`).
10. **Side-by-Side "Easy to Confuse" Mini-Cards:**
    - `=` (put inside) vs. `==` (ask if equal)
    - `/` (decimal division) vs. `//` (whole quotient) vs. `%` (leftover remainder)
    - `print()` (show on screen) vs. `return` (send value back)
    - `"5" + "5"` (`"55"`) vs. `5 + 5` (`10`)
    - Separate `if` blocks vs. `if / elif / else` ladder
    - Parameter (empty slot in `def`) vs. Argument (actual value passed when calling)
11. **Common Errors Translator Table:** `SyntaxError`, `IndentationError`, `NameError`, `TypeError`, `ValueError`, `ZeroDivisionError`.

---

## 6. Universal "Click Any Word or Symbol" Engine

Instead of manually wrapping only code tokens, build a **two-layer automatic linker**:

1. **Layer A — Code Token Clicker:** Every keyword, built-in function, variable name, number, string, operator (`+`, `//`, `==`, `+=`), bracket, colon, comma, comment, and leading indent dot inside code displays is clickable.
2. **Layer B — Plain-Text Concept Linker:** Maintain a dictionary of **65+ plain concepts** (e.g., *program, algorithm, sequence, interpreter, compiler, source code, bytecode, PVM, syntax, execute, line, variable, value, label, memory, address, binary, bit, byte, data type, integer, float, string, boolean, None, operator, operand, expression, statement, assignment, concatenation, type conversion, casting, floor division, modulus, remainder, exponent, precedence, comparison, logic, truthy, falsy, condition, branch, indentation, block, loop, iteration, range, infinite loop, break, continue, function, define, call, parameter, argument, return, scope, local, global, bug, syntax error, runtime error, logic error, traceback, debugging, comment, f-string, snake_case*).
   - A small pure-JS helper `linkifyText(htmlText)` scans lesson explanations, analogies, and table descriptions (skipping existing HTML tags / `<code>` duplicates) and wraps matching words in a subtle clickable button with a soft dashed underline.
   - Add a **"Word Hints: ON/OFF"** toggle in the header for distraction-free viewing on big screens.
3. **What the Concept Popup Card Shows (No rigid word limit!):**
   - Badge (Category: *Core Concept*, *Operator*, *Built-in Function*, *Syntax Symbol*, *Error Type*)
   - **"Basically..."** — Clear, natural spoken explanation (1 line or a short paragraph as needed)
   - **Everyday Analogy** — Relatable physical comparison
   - **Why We Care / Use It**
   - **Quick Example** (with a button: *Load in Live Python*)
   - **Behind the Scenes** — Simple explanation of what Python / the computer actually does inside (interpreter, memory, binary, bytecode, jump instructions)
   - **Common Mix-Up** — The #1 mistake beginners make
   - **Quick Check** — Tap-to-reveal question + answer
   - **"See Related Words"** chips (click right from one popup into another — e.g., inside `variable` click `memory` or `assignment`!).

---

## 7. 16:9 Live UI & Layout Blueprint

Preserve the warm, sharp, editorial aesthetic (not a bright childish red/blue site!):
- **Palette:** Warm paper `#FAF7F2`, crisp card `#FFFFFF`, deep charcoal ink `#1C1917`, terracotta amber `#B45309` (conceptual/highlights), sage green `#15803D` (real Python / success), deep slate `#0F172A` (code studio), muted rose `#BE123C` (errors/warnings).
- **Fonts:** *Fraunces* (headings), *Plus Jakarta Sans* (readable body), *JetBrains Mono* (code with ligatures OFF so `==`, `!=`, `>=`, `//` stay unmistakably separate).
- **Layout:**
  - **Clean 58px Top Bar:** `☰ Menu` (slide-over drawer for Modules, All Tables, Search, Word Guide, 40-Slot Roster) • Active Lesson Title • `Word Hints` toggle • `A-/A+` Projector Text Scale • `Swap Sides` • `Pick (1–40)` • `Sound` • `Fullscreen` • `Real Python` status dot.
  - **Draggable Center Split Workspace (16:9):**
    - **Left Panel — Visual & Explanation Stage:** Switches smoothly between:
      - `Learn & Tables` (warm conversational guide, interactive live tables, side-by-side confusion cards)
      - `Visual Story / Simulator` (the lesson's animated SVG stage + playback controls `Reset / Prev / Next / Auto` + dynamic live sliders!)
    - **Right Panel — Interactive Lab (Dark Slate Studio):**
      - `🧩 Mini-Project` (hands-on puzzle / builder connected directly to the left stage!)
      - `🔍 Code Breakdown` (every word/symbol clickable + line spotlighting synced with the visual stage)
      - `🧠 Practice` (prediction checks, fill-in-the-blanks, Parsons-problem block reorder rescue, gradual hints, Quick Vote quiz)
      - `⚡ Live Python` (editable CPython 3.12 via Pyodide, inline `input()`, **Friendly Error Translator**, AND a **Real-Time Trace Stepper** using `sys.settrace` showing actual executed line + live variable values + output at each step!)

---

## 8. Extra Ideas & High-Value Upgrades Added to This Plan

Beyond everything explicitly requested, these 10 refinements make the page genuinely extraordinary:

1. **Live Interactive Operator Lab:** Inside Lesson 5 & Lesson 7, drag sliders for `a` and `b` (e.g., `a = 15, b = 4`) and watch **every single row** of the Arithmetic (`+`, `-`, `*`, `/`, `//`, `%`, `**`) and Comparison (`==`, `!=`, `<`, `>`, `<=`, `>=`) tables recalculate live right in front of your eyes!
2. **Real `sys.settrace` Python Visualizer:** When running user-edited code in `⚡ Live Python`, record up to 200 real execution steps (line number, local variables dictionary, stdout text so far) and let users scrub backward & forward like Python Tutor!
3. **Friendly Error Translator:** Whenever real Python throws an exception, keep the real Python error line visible *and* show a calm amber/rose card right below explaining **what went wrong in plain English** + **one concrete fix**.
4. **Progressive Hints ("Breadcrumbs") + Parsons Rescue:** Stuck on a practice task? Offer: `Hint 1` → `Hint 2` → `Switch to Reorder Blocks` → `Show Solution`.
5. **Global Instant Search in the 3-Bar Menu:** Type `%`, `modulus`, `interpreter`, `while`, or `NameError` to immediately open its table row, lesson, or popup card.
6. **Live Presentation Zoom (`A- / A / A+`):** Instant scale toggle so text and reference tables remain razor-sharp from the back row of a 16:9 projector.
7. **Built-in Scratchpad / Editable Mini-Project Bridge:** Clicking "Try Live →" on *any* row in *any* table drops that exact snippet into the Live Python editor and runs it.
8. **Auto-Saved Progress & Bookmarks (`localStorage`):** Gentle green checkmarks beside finished lessons and remembered custom names in the 1–40 spinner.
9. **Keyboard Presenter Control:** `←` / `→` step animations, `Space` play/pause, `Ctrl+Enter` / `Cmd+Enter` run real Python, `Esc` close modals/drawers.
10. **Bonus Optional Exports (Phase 2 idea):** Print-friendly Cheat Sheet view (`@media print` CSS) so any table can be printed as a clean 1-page PDF handout with zero clutter.

---

## 9. Technical Blueprint & Build Checklist for an AI Coding Agent

### Single-File Architecture (`index.html`)
Organize the single `.html` file cleanly into clearly marked sections so it stays maintainable:

1. **`<head>` & CSS Design System:** Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), Tailwind CDN config, custom keyframe animations (pour, flame, bubbles, smoke, gentle bounce, drawer transitions, dashed clickable concept links, `@media print` table rules).
2. **HTML Shell:**
   - Overlay layers (flying orb transitions, slide-over 3-bar drawer, Concept Popup modal, Random Pick 1–40 modal).
   - Fixed 58px top bar.
   - Resizable split main workspace (`#leftPanel`, `#splitHandle`, `#rightPanel`).
3. **Structured Data Modules (inside `<script>`):**
   - `GLOSSARY`: 65+ plain-English, zero-jargon entries covering symbols, keywords, built-in functions, concepts, and errors (each with `{ category, title, basically, analogy, why, example, behindScenes, mixUp, checkQ, checkA, related[] }`).
   - `TABLES`: All 11 structured tables (`arithmetic`, `assignment`, `comparison`, `logical`, `precedence`, `dataTypes`, `builtins`, `symbols`, `namingRules`, `confusions`, `errors`).
   - `LESSONS`: Array of 12 progressive lesson objects:
     ```js
     {
       id, module: 1|2|3, num: 1..12, title, shortTitle,
       tagline,                  // natural 1-line spoken hook
       introParagraphs: [...],   // conversational explanation with clickable terms
       tableIds: [...],          // which TABLES render inside this lesson
       confusionIds: [...],      // side-by-side cards shown inside this lesson
       miniProject: { title, goal, stageKind, steps[], puzzleType, ... },
       codeLines: [...],         // synced with visual steps & Code Breakdown tab
       practice: { predict, fillBlanks, parsons, quickVote, hints[] },
       liveStarter: "..."        // real CPython 3.12 code
     }
     ```
4. **Core Engine Modules:**
   - `linkifyText(str)` — wraps glossary terms safely (never breaks HTML tags or double-wraps; longest-match first).
   - `renderTable(tableId, liveVars)` — builds crisp tables with optional live recalculation & "Try Live" button.
   - `renderVisualStage(lesson, stepIdx)` — SVG story/diagram renderers (`chai`, `pipeline`, `ticket`, `boxes`, `typeTags`, `billSplitter`, `envelope`, `gate`, `trafficLight`, `loopTrack`, `kettleWhile`, `machine`, `scopeFrames`).
   - `initPyodide()` + `runRealPython(code, { trace, chaiBridge })` — genuine CPython 3.12 with AST async transform for inline `input()`, infinite-loop safety tick counter, optional `sys.settrace` step capture, and `translateError(rawTraceback)`.
   - `SoundFX` — mutable pure Web Audio API synthesizer.
   - `Storage` — saves completed lessons, custom 1–40 list, font scale, and word-hint preference.
   - **Security/Safety:** Always escape user-supplied HTML strings; restrict Pyodide loops via tick cap.
   - **Resilience:** Friendly offline fallback message if Pyodide CDN is slow/blocked so all explanations, tables, puzzles, and visual simulations still work 100% offline.

### Pre-Delivery Verification Checklist
Before delivering the built HTML file, verify every single item:
- [ ] Zero forbidden words (`Feynman`, `David Malan`, `Malan`, `Harvard`, `Stanford`, `teacher`, `student`, `classroom`, `professor`, `lecture`) appear anywhere in visible DOM text.
- [ ] App opens on Lesson 1 (**How Python Works**), **not** an untitled Chai demo — and Chai sits neatly inside Lesson 1 as its mini-project.
- [ ] All 12 lessons exist across Modules 1–3, each with conversational explanations, matching reference tables, a unique mini-project, code breakdown, practice checks, hints, and live runnable code.
- [ ] Every table listed in Section 5 is complete and renders clearly on both 16:9 desktop (1280×720, 1920×1080) and mobile viewports.
- [ ] Clicking *both* code symbols (`//`, `==`, `+=`, `:`, `#`, indent dots) *and* plain explanation words (`interpreter`, `bytecode`, `variable`, `operand`, `iteration`, `scope`) opens rich popups with zero broken links.
- [ ] Live sliders inside the Operators & Comparison tables recalculate rows accurately.
- [ ] Live `sys.settrace` stepper accurately steps forward/backward through real edited Python code and displays live variable values.
- [ ] Friendly Error Translator handles all 6 beginner error types cleanly alongside the raw Python error line.
- [ ] Inline `input()` works smoothly inside the Live Python terminal without freezing or using browser `prompt()`.
- [ ] Infinite loop guard safely interrupts `while True: pass`.
- [ ] No overlapping layouts, clipped SVGs, dead buttons, or console errors.

---

## 10. Quick Decisions Before Building (Confirm or Adjust!)

Before I rebuild `index.html` from this plan, let me know if you want to adjust anything:
1. **Menu scope:** Start with all **12 complete lessons** across Modules 1–3 right away (all in one clean single HTML file), or build **Module 1 first (deepest detail)** and add Modules 2–3 in pass 2? *(Recommendation: Build all 12 right away with rich tables, interactive labs, and full `sys.settrace` stepper!)*
2. **Everyday project themes:** Are Indian/everyday examples (Masala Chai, Canteen Bill Split, Movie Ticket, ₹ Rupees, Smart Traffic Light, ATM PIN) ideal for you?
3. **1–40 Random Spinner:** Keep the neutral **"Pick (1–40)"** button in the top bar (without using any forbidden words), or remove it completely?
4. **Print Cheat Sheet:** Should I also include a clean **"Print Tables"** button so any reference table prints cleanly to PDF?
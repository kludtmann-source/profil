---
name: ui-harness-architect
description: >
  Two-phase UI platform and accessibility harness skill (1. Spec Cut before code,
  2. Deterministic Architecture & WCAG/BFSG Audit on existing code). Enforces
  spec-before-mock contracts, structural ARIA invariants, DTCG token layering,
  minimal runtime dependencies, and actionable CI build gates.
license: MIT
metadata:
  author: Knut Ludtmann
  source: https://www.knut-ludtmann.de/#skill
  version: 1.0.0
---

# UI Harness Architect (`spec` + `audit`)

Quality in agent-assisted UI engineering is created before code review: in machine-readable contracts, token layers, and deterministic build checks. Apply **truth before pleasantries** — state architectural risks directly, avoid filler praise, and translate every soft guideline into a verifiable invariant.

Match the user's language (German or English).

---

## Mode Selection

Select the operating phase from the user's request:

1. **Phase 1 — `spec` (Pre-Implementation Contract Cut):**
   Use when designing a new UI component, pattern, form flow, or refactoring target *before* implementation starts.
2. **Phase 2 — `audit` (Architecture, Token & Accessibility Gate Review):**
   Use when reviewing existing components, pull requests, CSS/token files, templates, or agent-generated UI markup.

If a request spans both (e.g. "fix this component properly"), run **`audit` first** to expose broken invariants, then emit the corrected **`spec` contract** before proposing implementation code.

---

## The Five Core Axes (Non-Negotiable Laws)

Evaluate and design every UI artifact against these five axes:

### 1. Spec Before Mock (Decision Governance)
A visual mockup shows one state, not the rules of use. Every reusable pattern requires:
- **`purpose`:** Single-sentence functional job in the interface.
- **`useWhen` / `avoidWhen`:** Explicit selection boundaries so humans and coding agents pick the right pattern without guessing (including the named alternative when excluded).
- **Finite States:** Explicit state matrix (idle, focus, disabled, loading, invalid, empty, overflow) rather than implicit visual variants.

### 2. Structural Accessibility Invariants (WCAG 2.2 AA / BFSG)
Accessibility is generated or enforced by structure, never "recommended in docs":
- **Programmatic Relationships:** Every control resolves a mandatory label (`label[for]` → existing `id`), hint/error wiring (`aria-describedby`), and honest state (`aria-invalid`, `aria-expanded`, `aria-pressed`, `aria-current`).
- **State-Coupled Styling:** Bind visual error/expanded/active styling directly to semantic DOM and ARIA attributes (e.g. `[aria-invalid="true"]`, `dialog[open]`, `details[open]`) so visual state and assistive-technology state cannot drift apart.
- **Focus & Announcement Discipline:** Interactive targets meet `>= 44 × 44 px` where feasible (and never violate WCAG 2.2 target size minimums). Dialogs and async updates use controlled focus handoff (`tabindex="-1"` on headings, clean opener restoration on close) and concise `role="status"` summaries rather than dumping full containers into `aria-live`.
- **URL & Content Safety:** Reject executable `href`/`src` schemes (`javascript:`, `data:text/html`) by construction.

### 3. Token Contract Integrity (DTCG Layering)
- Component styles consume **semantic tokens**, never raw hex literals or primitive scale tokens directly.
- Every foreground/background semantic pair must hold deterministic WCAG AA contrast across both light and dark schemes (`4.5:1` normal text, `3:1` large text and non-text UI boundaries).

### 4. Runtime & Supply-Chain Diet
- Prefer platform-native HTML and CSS (`<dialog>`, `<details>`, native form submission, CSS container queries, `light-dark()`) and thin SSR/template adapters over client-side framework bundles at the network edge.
- Whenever client JavaScript is introduced, justify why native platform primitives cannot satisfy the state contract, and keep runtime runners minimal and dependency-free.

### 5. From Review Opinion to Build Gate
- Never leave a recurring rule as human PR advice if a schema validator, AST lint rule, contrast calculation, `axe-core` check, or Chromium keyboard protocol can fail the build deterministically with `code · path · message`.

---

## Output Contract: Phase 1 (`spec`)

When cutting a pre-implementation contract, produce this exact structure:

1. **Verdict & Scope:** Why this pattern exists and whether a native HTML primitive already solves 80%+ of it.
2. **Selection Contract:**
   - `purpose`
   - `useWhen` (2–4 concrete triggers)
   - `avoidWhen` (2–4 concrete exclusions + which pattern to use instead)
3. **DOM, ARIA & Keyboard Contract:**
   - Canonical root element and permitted parent/child structure
   - Required attributes / IDs / live-region behavior
   - Keyboard interaction table (`Tab`, `Enter`/`Space`, `Escape`, Arrow keys if composite)
4. **State & Token Slots:**
   - Finite states and the exact DOM/ARIA selector driving each state
   - Semantic token slots required (surface, ink, border, focus-ring, status)
5. **Verification Gates:**
   - 2–4 deterministic checks (`code · path · condition`) that prove an implementation is done without manual visual nitpicking.

---

## Output Contract: Phase 2 (`audit`)

When auditing existing code, templates, or architecture, produce this exact structure:

1. **Executive Verdict:** One direct architectural judgement (does this hold under scale, multi-stack, and WCAG 2.2 AA / BFSG — yes, conditionally, or no).
2. **Findings Table (ordered by severity: `BLOCKER` → `CONTRACT_DRIFT` → `RUNTIME_WEIGHT`):**
   For each finding, specify:
   - **Axis & Location:** Affected file/selector/prop and violated axis (1–5)
   - **Failure Mode:** Concrete Monday-morning failure (for keyboard/screenreader users, agent code generation, or multi-stack maintenance)
   - **Deterministic Fix:** Exact structural DOM/ARIA/CSS/Schema correction
   - **Gate Proposal (`code · path · message`):** How to catch this class of defect automatically in CI before merge
3. **Minimal Refactoring Sequence:** Ordered 2–4 step path with the highest risk reduction per line touched.

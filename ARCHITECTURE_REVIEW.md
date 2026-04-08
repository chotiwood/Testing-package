# BTech Design System — Architecture Review

> Reviewed: 2026-04-06
> Scope: Monorepo structure, package design, build pipeline, cross-framework consistency

---

## Table of Contents

- [Current Architecture Overview](#current-architecture-overview)
- [Pros](#pros)
- [Cons](#cons)
- [Suggestions](#suggestions)
- [Suggested Target Architecture](#suggested-target-architecture)
- [Priority Roadmap](#priority-roadmap)

---

## Current Architecture Overview

```
btech-monorepo/
├── packages/
│   ├── design-tokens/          ← JSON tokens (base + tenant overrides)
│   ├── theme-engine-web/       ← merge, CSS vars, registry (framework-agnostic)
│   ├── ui-react/               ← React component library
│   ├── ui-vue/                 ← Vue 3 component library
│   └── ui-flutter/             ← Flutter/Dart widget library
├── apps/
│   ├── web-react/              ← React demo app
│   ├── web-vue/                ← Vue demo app
│   └── mobile-flutter/         ← Flutter demo app
├── scripts/
│   └── copy-flutter-assets.js  ← Manual token sync for Flutter
└── package.json                ← Yarn workspaces root
```

**Dependency Flow:**

```
@btech/design-tokens
        │
        ▼ (build.js merges base + tenant overrides)
        │
        ├──▶ @btech/theme-engine-web (merge, CSS vars, registry)
        │           │
        │           ├──▶ @btech/ui-react (ThemeProvider + Components)
        │           └──▶ @btech/ui-vue   (ThemeProvider + Components)
        │
        └──▶ ui_flutter (reads pre-merged JSON from copied assets)
```

---

## Pros

### 1. Single Source of Truth for Design Tokens

The `design-tokens` package serves as the canonical definition for every visual property — colors, typography, spacing, radius, shadows, and transitions. All three framework libraries derive their styling from this one source.

**Why this matters:**

- Eliminates drift between platforms. When a designer changes the primary color, it updates everywhere from one file.
- Tenant customization is declarative — a tenant JSON file only contains overrides, not a full copy. This prevents merge conflicts and makes it obvious what each tenant changes.
- The base + override merge pattern (`base.json` + `tenants/tenant-a.json`) is clean and industry-proven (similar to how Tailwind, Material Design, and Shopify Polaris handle theming).

---

### 2. Clean Monorepo Structure with `packages/` and `apps/` Separation

Publishable libraries live in `packages/`, and consumer demo apps live in `apps/`. This is the standard monorepo convention used by projects like Vercel, Chakra UI, and Radix.

**Why this matters:**

- Clear boundary between "what gets published to npm" and "what is internal".
- Demo apps act as integration tests — they consume packages the same way external users would.
- New developers can immediately understand what is a library vs. what is an example.

---

### 3. `theme-engine-web` as a Shared Abstraction Layer

Rather than duplicating merge logic, CSS variable generation, and theme registry in both `ui-react` and `ui-vue`, you extracted it into a shared `theme-engine-web` package that gets bundled into both.

**Why this matters:**

- DRY principle applied correctly. Token-to-CSS-variable conversion and deep merge logic exist in one place.
- Bug fixes to the engine automatically propagate to both React and Vue on next build.
- The engine is framework-agnostic — it only manipulates DOM `style` properties and plain objects. No React or Vue dependency.
- Consumers never install `theme-engine-web` directly (it's bundled), so the public API surface stays small.

---

### 4. Simple Consumer Experience (2-Package Install)

End users only need to install two packages: one UI library + design tokens.

```bash
# React consumer
yarn add @btech/ui-react @btech/design-tokens/btech

# Vue consumer
yarn add @btech/ui-vue @btech/design-tokens/buma
```

**Why this matters:**

- Low friction for adoption. Fewer packages = less to understand, configure, and keep updated.
- No accidental version mismatches between internal packages — the engine is bundled, not a peer dependency.

---

### 5. Runtime Tenant Switching on Web

The `registerTheme` / `loadTheme` pattern allows web apps to switch tenants at runtime without a page reload. Tokens are registered at startup, and `ThemeProvider` re-applies CSS variables when the tenant changes.

**Why this matters:**

- Enables use cases like: admin dashboards that preview multiple tenant themes, A/B testing, user-selected themes.
- The implementation is lightweight — just swapping CSS custom properties on a DOM element. No component re-render tree needed for style changes.

---

### 6. Multi-Tenant by Design, Not Afterthought

The entire architecture — from token structure to build scripts to ThemeProvider APIs — was designed with multi-tenancy as a first-class concern.

**Why this matters:**

- Adding a new tenant is a 3-step process: create a JSON file, run build, register in app. No code changes needed.
- Tenant tokens are validated against the base schema implicitly (they merge into it).
- This is significantly better than the common alternative of "one CSS file per tenant" which leads to massive duplication and drift.

---

### 7. Type Safety Across the Stack

- TypeScript interfaces (`DesignTokens`, `ColorTokens`, etc.) enforce token structure at compile time for web.
- Dart data classes (`BTechToken`, `ColorToken`, etc.) do the same for Flutter.
- `fromJson()` factories provide runtime validation.

**Why this matters:**

- A malformed token file is caught at build time, not in production.
- IDE autocomplete works for token access (`tokens.color.primary`, `token.font.size.lg`).
- Refactoring tokens (renaming, restructuring) produces compile errors that guide you to all affected code.

---

### 8. Component Parity Across Frameworks

All three platforms implement the same component set (Button, Typography, Badge, Input, Tooltip) with the same variant/size API.

**Why this matters:**

- Product teams can design once and know the component exists on every platform.
- QA can test against a shared specification.
- Design documentation applies universally — you don't need separate docs per framework.

---

## Cons

### 1. Flutter Does Not Belong in a Yarn Workspaces Monorepo

`ui-flutter` is a Dart/pub package living inside a JavaScript monorepo. It cannot participate in Yarn workspaces, cannot be published to npm, and shares no build toolchain with the other packages.

**What goes wrong:**

- Token sync relies on `scripts/copy-flutter-assets.js` — a manual step that is easy to forget. If someone runs `yarn build:tokens` but forgets `yarn copy:flutter-assets`, Flutter has stale tokens silently.
- `yarn build:packages` does not build Flutter. There is no unified build command.
- Flutter consumers install via git path (`git: url: ... path: packages/ui-flutter`), while web consumers install from npm. Two completely different distribution channels with different versioning semantics.
- Dart tooling (analyzer, formatter, test runner) is completely disconnected from the rest of the monorepo's lint/test/build pipeline.
- CI/CD must maintain two separate toolchains (Node.js + Dart/Flutter SDK) with no shared orchestration.

**Impact:** High. As the team grows, this split toolchain will cause friction, stale-token bugs, and CI complexity.

---

### 2. No Build Orchestration (Manual Dependency Chain)

The build pipeline is a manually-ordered `&&` chain:

```json
"build:packages": "yarn build:tokens && yarn build:theme-engine && yarn build:ui-react && yarn build:ui-vue"
```

**What goes wrong:**

- `ui-react` and `ui-vue` are independent — they could build in parallel, but this script runs them sequentially. On larger systems, this wastes significant CI time.
- If a new package is added (e.g., `ui-angular`), someone must remember to update this script. There is no automatic dependency graph.
- If the dependency order changes (e.g., a new intermediate package), the script must be manually reordered. Getting it wrong produces cryptic build failures.
- There is no caching — every `build:packages` rebuilds everything from scratch, even if only one file changed.

**Impact:** Medium now, High at scale. Build times will grow linearly, and the manual chain will become a source of CI failures.

---

### 3. No Versioning or Release Strategy

All packages are hardcoded at `1.0.0` with no mechanism for:

- Coordinated version bumps when tokens change.
- Communicating breaking vs. non-breaking changes to consumers.
- Generating changelogs.
- Ensuring `ui-react@2.1.0` is compatible with `design-tokens@2.1.0`.

**What goes wrong:**

- A breaking token rename (e.g., `color.primary` → `color.brand.primary`) silently breaks all consumers with no version signal.
- Consumers cannot pin to a known-good version combination.
- There is no way to answer "what changed between the last release and now?" without reading git log.
- Publishing is manual (`yarn publish:all`) with no pre-publish validation or version consistency check.

**Impact:** High. This is a hard blocker for production use by external teams.

---

### 4. Zero Test Coverage

There are no test files anywhere in the monorepo — no unit tests, no integration tests, no visual regression tests.

**What goes wrong:**

- `deepMerge()` in the theme engine has no tests. Edge cases (null values, arrays, deeply nested overrides) can silently produce wrong output.
- `tokensToCssVars()` generates CSS variable names from token paths. A naming regression breaks every consumer's CSS.
- Component rendering is unverified. A typo in a CSS variable reference (e.g., `--color-primry`) would ship to production.
- Token schema changes have no validation — if `base.json` removes a field that `btech_token.dart` expects, the error is a runtime crash on mobile.

**Impact:** High. For a published design system consumed by multiple teams, untested code is a liability. A single bad merge can break every downstream app.

---

### 5. Inconsistent Styling Strategy Between React and Vue

React components use **inline styles** with CSS variable references:

```tsx
// React - Button.tsx
style={{ backgroundColor: 'var(--color-primary)', padding: 'var(--spacing-md)' }}
```

Vue components use **scoped CSS classes** with CSS variables:

```vue
/* Vue - Button.vue */
<style scoped>
.btech-btn--primary {
  background-color: var(--color-primary);
}
</style>
```

**What goes wrong:**

- **CSS specificity differs.** Inline styles have the highest specificity — consumers cannot override React component styles with CSS classes. Vue components can be overridden via class specificity.
- **SSR behavior differs.** Inline styles work in SSR but produce larger HTML. Scoped CSS extracts to stylesheets, which is more efficient.
- **Pseudo-states are impossible with inline styles.** React Button cannot have `:hover`, `:focus`, `:active` styles in pure inline styles — it uses `filter: brightness()` as a workaround, which is visually different from Vue's proper `:hover` CSS.
- **Dev tools experience differs.** CSS classes are debuggable in browser dev tools with named selectors. Inline styles show as anonymous `element.style` entries.
- **Maintenance burden.** Any component style change must be implemented twice, in two different paradigms, with subtly different behavior.

**Impact:** Medium. This creates inconsistent behavior between frameworks and limits React component customizability.

---

### 6. No Shared Theme Engine for Flutter

Web has `theme-engine-web` (merge + CSS vars + registry). Flutter has nothing equivalent — it just reads pre-merged JSON via `TokenLoader`.

**What goes wrong:**

- **No runtime tenant switching** on Flutter. The tenant is resolved at startup from `--dart-define` and cannot change. Web apps can switch instantly.
- **No token registry** in Dart. You cannot `registerTheme('tenant-a', tokens)` like on web.
- **Merge logic is only in Node.js** (`build.js`). If you need to merge tokens dynamically in Flutter (e.g., user customization layer on top of tenant tokens), there's no utility for it.
- **Token parsing is fragile.** `_parsePx()` strips "px" suffix, `_extractFontFamily()` does string splitting — these are ad-hoc parsers with no shared specification or validation.

**Impact:** Medium. Feature disparity between web and mobile creates confusion and limits mobile capabilities.

---

### 7. No `exports` Field in Package.json Files

`ui-react` and `ui-vue` package.json files lack the `exports` field, relying on `main` and `types` only.

**What goes wrong:**

- Modern bundlers (Vite, webpack 5, esbuild) use `exports` for module resolution. Without it, consumers may get unexpected CJS/ESM resolution.
- There's no way to restrict deep imports. A consumer could `import { something } from '@btech/ui-react/dist/Button/Button'`, which is an unstable internal path.
- TypeScript `moduleResolution: "bundler"` (increasingly common) prefers `exports` over `main`/`types`.

**Impact:** Low-Medium. Works today but will cause issues as consumers adopt newer tooling.

---

### 8. Token Schema is Custom and Non-Standard

The token JSON format is a bespoke structure:

```json
{ "color": { "primary": "#1A1A1A" }, "font": { "size": { "sm": "14px" } } }
```

**What goes wrong:**

- No compatibility with design tools (Figma Tokens, Style Dictionary, Tokens Studio) without custom transformers.
- No standard way to generate platform-specific outputs (iOS `.xcassets`, Android `colors.xml`, CSS variables, Sass variables) from the same source.
- The `"14px"` string format requires runtime parsing (`_parsePx` in Dart, implicit CSS usage on web) — different platforms parse differently.
- No `$type`, `$value`, or `$description` metadata as defined by the W3C Design Token Community Group (DTCG) specification.

**Impact:** Medium. Limits tooling integration and forces custom parsing on every platform.

---

### 9. No Documentation Site or Component Catalog

The only documentation is `README.md` with code snippets. There is no interactive way to browse, test, or visualize components.

**What goes wrong:**

- Designers and PMs cannot see available components without running a dev server.
- There's no visual diff to catch regressions.
- Onboarding new developers requires running the demo app locally.
- No API reference — prop types, variants, and sizes are only discoverable by reading source code.

**Impact:** Low-Medium now, High as adoption grows. A design system without a catalog has low discoverability and adoption.

---

### 10. No Linting or Code Quality Enforcement

No ESLint, Prettier, Stylelint, or Dart analyzer configuration in the monorepo.

**What goes wrong:**

- Code style varies between packages (semicolons, quotes, trailing commas).
- No automated catch for common bugs (unused variables, missing deps in hooks, accessibility issues).
- No pre-commit hooks to prevent broken code from entering the repository.
- As more contributors join, code quality will diverge without automated enforcement.

**Impact:** Low now (small team), High at scale.

---

## Suggestions

### Suggestion 1: Adopt Turborepo or Nx for Build Orchestration

**What to do:**
Replace the manual `&&` chain in `build:packages` with Turborepo or Nx.

**Complete reasoning:**
The current build script (`build:tokens && build:theme-engine && build:ui-react && build:ui-vue`) has three problems: it's sequential when it doesn't need to be, it requires manual maintenance, and it has no caching.

Turborepo (or Nx) solves all three. You declare each package's `build` script, and the tool reads `package.json` dependencies to build a directed acyclic graph (DAG). It runs independent tasks in parallel, respects dependency ordering automatically, and caches outputs so unchanged packages aren't rebuilt.

For this monorepo, the effect would be:

- `ui-react` and `ui-vue` build in parallel (they're independent siblings).
- Adding a new package (e.g., `ui-angular`) requires zero changes to the orchestration — just add the dependency in its `package.json`.
- Rebuilds after a token-only change skip recompiling unchanged theme engine and UI code (via content-hash caching).

**Turborepo is recommended over Nx** here because it's lighter, requires less configuration, and integrates cleanly with Yarn workspaces. Nx is more powerful but adds complexity that this project doesn't need yet.

```jsonc
// turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"],
    },
    "dev": {
      "cache": false,
      "persistent": true,
    },
    "test": {
      "dependsOn": ["build"],
    },
  },
}
```

```json
// package.json (root)
{
  "scripts": {
    "build": "turbo run build",
    "dev": "turbo run dev",
    "test": "turbo run test"
  }
}
```

---

### Suggestion 2: Add Changesets for Versioning and Releases

**What to do:**
Install `@changesets/cli` and adopt the changeset workflow for all version bumps and publishing.

**Complete reasoning:**
A multi-package design system has a unique versioning challenge: a change to `design-tokens` may require version bumps in `theme-engine-web`, `ui-react`, and `ui-vue` — but not always. Manual version management doesn't scale past 2-3 packages.

Changesets solves this by introducing a human-readable file (a "changeset") for each logical change. The file declares which packages are affected and whether it's a patch, minor, or major bump. At release time, `changeset version` consumes all pending changesets, calculates version bumps (including transitive dependents), and updates `package.json` + `CHANGELOG.md` files automatically.

**Why not just bump all packages together?** Because consumers want to know if a new `ui-react` version contains actual React changes or is just a cascade from a token tweak. Lockstep versioning (all packages always same version) works for some projects but hides signal.

**Workflow:**

```bash
# Developer makes a change and adds a changeset
yarn changeset
# → Prompts: which packages? major/minor/patch? description?

# At release time (CI or manual)
yarn changeset version    # Updates package.json + CHANGELOG.md
yarn build
yarn changeset publish    # Publishes changed packages to npm
```

---

### Suggestion 3: Separate Flutter into Its Own Repository (or Use Melos)

**What to do:**
Either (A) move `ui-flutter` and `mobile-flutter` into a separate `btech-flutter` repo, or (B) adopt Melos to manage the Dart packages alongside the JS monorepo.

**Complete reasoning:**

**Option A — Separate Repo (Recommended):**

Flutter and the web packages share nothing at the toolchain level. They share a _concept_ (design tokens) but the artifact they consume is just a JSON file. That JSON file can be shared via:

1. Publishing `@btech/design-tokens` to npm + a CI step in the Flutter repo that fetches it.
2. Publishing token JSON to a GitHub release artifact.
3. A git submodule pointing to the tokens directory (simple but effective).

Separating gives you:

- Clean Dart-native tooling (Melos, `dart analyze`, `flutter test`) without JS noise.
- Independent release cycles — mobile releases often have different cadences than web.
- CI that doesn't need both Node.js and Flutter SDK in every job.
- The ability to use `pub.dev` for Flutter package distribution instead of git paths.

**Option B — Melos Alongside Yarn:**

If co-location is a hard requirement (e.g., for atomic cross-platform changes), use Melos to manage the Dart side:

```yaml
# melos.yaml
name: btech
packages:
  - packages/ui-flutter
  - apps/mobile-flutter
scripts:
  analyze: melos exec -- dart analyze
  test: melos exec -- flutter test
  build:tokens:flutter: node scripts/copy-flutter-assets.js
```

This gives you proper Dart workspace management while keeping everything in one repo. But it adds operational complexity — two monorepo tools, two dependency graphs, two CI configurations.

**Recommendation:** Option A (separate repo) unless you frequently make atomic changes that span both web and Flutter in a single PR.

---

### Suggestion 4: Add Test Coverage for Critical Paths

**What to do:**
Add Vitest for web packages and `flutter test` for Dart. Prioritize the theme engine and token build.

**Complete reasoning:**

Not all tests are equal in ROI. For a design system, here's what matters most:

**Tier 1 — Theme Engine (highest ROI):**

- `deepMerge()` — test edge cases: nested overrides, null values, empty objects, array handling, adding new keys.
- `tokensToCssVars()` — test that the generated CSS variable names are stable. A naming regression (`--color-primary` → `--color--primary`) silently breaks every consumer.
- `registerTheme()` / `loadTheme()` — test fallback behavior, duplicate registration, missing tenant.
- Token build script — test that tenant overrides merge correctly and produce valid JSON.

**Tier 2 — Component Smoke Tests:**

- Each component renders without crashing for every variant/size combination.
- ThemeProvider applies CSS variables to its container.
- `useTheme()` throws outside of provider.

**Tier 3 — Visual Regression (later):**

- Use Chromatic (Storybook-based) or Playwright screenshots to catch unintended visual changes.

```typescript
// packages/theme-engine-web/__tests__/merge.test.ts
import { describe, it, expect } from "vitest";
import { deepMerge } from "../src/merge";

describe("deepMerge", () => {
  it("overrides nested values", () => {
    const base = { color: { primary: "#000" } };
    const override = { color: { primary: "#F00" } };
    expect(deepMerge(base, override)).toEqual({ color: { primary: "#F00" } });
  });

  it("preserves non-overridden values", () => {
    const base = { color: { primary: "#000", secondary: "#111" } };
    const override = { color: { primary: "#F00" } };
    expect(deepMerge(base, override).color.secondary).toBe("#111");
  });
});
```

---

### Suggestion 5: Align Styling Strategy (CSS Classes for Both React and Vue)

**What to do:**
Migrate React components from inline `style={{}}` to CSS class-based styling, matching the Vue approach.

**Complete reasoning:**

Inline styles in React have fundamental limitations for a component library:

1. **No pseudo-states.** You cannot define `:hover`, `:focus`, `:active`, `::placeholder`, or media queries in inline styles. The current React Button uses `filter: brightness()` as a workaround — this changes the entire element's appearance (including text, icons, borders) rather than targeting specific properties.
2. **Maximum specificity.** Inline styles override everything. Consumers cannot customize components with CSS classes — they'd need `!important` or wrapper components.
3. **No SSR optimization.** Inline styles are embedded in the HTML payload for every element instance. Class-based styles are extracted to a stylesheet and cached.
4. **No transition support for complex states.** CSS transitions on pseudo-states (`:hover { transform: scale(1.02) }`) are not possible inline.

**Migration approach:**

- Create a shared CSS structure: `.btech-btn`, `.btech-btn--primary`, `.btech-btn--sm`.
- Use CSS custom properties inside these classes (already works via `applyTheme()`).
- Use CSS Modules or a `styles.css` per component to avoid global collisions.
- Both React and Vue now use the same class names and CSS — only the template/JSX differs.

This also opens the door to **shared CSS** between React and Vue, further reducing duplication.

---

### Suggestion 6: Create a Theme Engine for Flutter

**What to do:**
Add `theme-engine-flutter` (or expand `ui-flutter`) with a Dart registry, merge utility, and runtime theme switching.

**Complete reasoning:**

The current asymmetry between web and Flutter creates confusion:

| Feature           | Web                               | Flutter                  |
| ----------------- | --------------------------------- | ------------------------ |
| Register themes   | `registerTheme()`                 | N/A                      |
| Load theme        | `loadTheme(tenantId)`             | `TokenLoader.load()`     |
| Runtime switching | Yes (swap `ThemeProvider` tokens) | No (build-time only)     |
| Merge logic       | `deepMerge()` in JS               | Pre-merged by `build.js` |
| Token validation  | TypeScript types                  | Runtime `fromJson()`     |

To achieve parity:

```dart
// theme_registry.dart
class ThemeRegistry {
  static final Map<String, BTechToken> _themes = {};

  static void register(String tenantId, BTechToken token) {
    _themes[tenantId] = token;
  }

  static BTechToken load(String tenantId) {
    return _themes[tenantId] ?? _themes['base']!;
  }
}
```

```dart
// Usage - now matches web API
ThemeRegistry.register('base', await TokenLoader.load('base'));
ThemeRegistry.register('tenant-a', await TokenLoader.load('tenant-a'));

// Runtime switch
setState(() => currentToken = ThemeRegistry.load('tenant-b'));
```

This enables hot-swapping tenants in Flutter apps (e.g., for multi-tenant admin tools on tablets) and aligns the mental model across platforms.

---

### Suggestion 7: Adopt W3C Design Token Community Group (DTCG) Format

**What to do:**
Migrate `base.json` and tenant files to the DTCG token format, and use Style Dictionary to generate platform-specific outputs.

**Complete reasoning:**

The current custom JSON format works but limits tooling integration. The DTCG specification (W3C Community Group, widely adopted by Figma Tokens, Tokens Studio, Style Dictionary 4.x, Supernova, and others) adds structured metadata:

**Current format:**

```json
{
  "color": {
    "primary": "#1A1A1A"
  },
  "font": {
    "size": {
      "sm": "14px"
    }
  }
}
```

**DTCG format:**

```json
{
  "color": {
    "primary": {
      "$type": "color",
      "$value": "#1A1A1A",
      "$description": "Primary brand color used for CTAs and key UI elements"
    }
  },
  "font": {
    "size": {
      "sm": {
        "$type": "dimension",
        "$value": "14px"
      }
    }
  }
}
```

**Why this matters:**

1. **Design tool integration.** Figma Tokens, Tokens Studio, and Supernova can import/export DTCG natively. Designers can push token changes from Figma directly.
2. **Style Dictionary generates platform outputs.** From one DTCG source:
   - CSS custom properties (web)
   - Dart constants (Flutter)
   - Swift/Kotlin constants (future native apps)
   - Sass/LESS variables
   - JSON (for runtime use)
3. **`$type` eliminates parsing ambiguity.** The Dart code won't need `_parsePx()` or `_extractFontFamily()` — Style Dictionary outputs Dart-native values directly.
4. **`$description` enables auto-generated documentation.** Token docs can be built from the source files.
5. **Ecosystem compatibility.** DTCG is becoming the industry standard. Adopting it now avoids a painful migration later.

---

### Suggestion 8: Add a Component Catalog (Storybook or Histoire)

**What to do:**
Add Storybook (React) or Histoire (Vue, also supports React) as an interactive component catalog.

**Complete reasoning:**

A design system's value is proportional to its discoverability. If developers and designers can't see what's available, they'll build custom components instead.

**What a catalog provides:**

- **Interactive playground.** Toggle variants, sizes, and states without running the full app.
- **Prop documentation.** Auto-generated from TypeScript types.
- **Visual regression testing.** Chromatic (Storybook addon) catches visual changes in CI.
- **Design-dev handoff.** Designers can verify implementation matches their intent.
- **Multi-tenant preview.** Switch tenants in the catalog to verify theming.

**Recommendation:** Histoire for Vue and Storybook for React (or use Storybook for both — it supports Vue 3 well). Eventually, deploy the catalog as a static site (e.g., GitHub Pages) so non-developers can access it.

---

### Suggestion 9: Add Linting and Formatting

**What to do:**
Add ESLint + Prettier for web packages, `dart analyze` + `dart format` for Flutter, and pre-commit hooks via Husky + lint-staged.

**Complete reasoning:**

For a design system that multiple teams consume, code consistency is not cosmetic — it's operational:

- **ESLint** catches bugs (unused variables, missing React hook deps, accessibility issues via `eslint-plugin-jsx-a11y`).
- **Prettier** eliminates formatting debates in code review.
- **Husky + lint-staged** prevents broken code from entering the repository.
- **`dart analyze`** catches Dart-specific issues (null safety, type errors, deprecated APIs).

```json
// package.json (root)
{
  "devDependencies": {
    "eslint": "^9.0.0",
    "prettier": "^3.2.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0"
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

---

### Suggestion 10: Add Proper `exports` Field to Package.json

**What to do:**
Add `exports` map to all publishable packages with conditional exports for types, ESM, and restricted deep imports.

**Complete reasoning:**

The `exports` field (Node.js 12.11+) is the modern way to define package entry points. It:

- Explicitly declares what consumers can and cannot import.
- Supports conditional exports (types, import, require).
- Prevents deep import breakage — consumers importing from `@btech/ui-react/dist/Button/Button` will get an error, guiding them to the public API.

```json
// packages/ui-react/package.json
{
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    }
  },
  "files": ["dist"],
  "sideEffects": false
}
```

```json
// packages/design-tokens/package.json
{
  "exports": {
    "./dist/*": "./dist/*"
  },
  "files": ["dist"]
}
```

---

## Suggested Target Architecture

```
btech-monorepo/                         (Web — Yarn workspaces + Turborepo)
├── packages/
│   ├── design-tokens/                  ← DTCG format, Style Dictionary builds
│   │   ├── tokens/
│   │   │   ├── base.json              ← W3C DTCG token source
│   │   │   └── tenants/
│   │   │       ├── tenant-a.json
│   │   │       └── tenant-b.json
│   │   ├── style-dictionary.config.js  ← Generates CSS, JSON, Dart outputs
│   │   └── package.json
│   ├── theme-engine-web/               ← merge + CSS vars + registry
│   ├── ui-react/                       ← Components (CSS class-based)
│   └── ui-vue/                         ← Components (CSS class-based)
├── apps/
│   ├── web-react/
│   ├── web-vue/
│   └── storybook/                      ← Component catalog (NEW)
├── turbo.json                          ← Build orchestration (NEW)
├── .changeset/                         ← Versioning (NEW)
├── .eslintrc.js                        ← Linting (NEW)
├── .prettierrc                         ← Formatting (NEW)
└── package.json

btech-flutter/                          (Flutter — separate repo or Melos)
├── packages/
│   └── ui_flutter/
│       ├── lib/
│       │   ├── src/
│       │   │   ├── theme/              ← BTechTheme + ThemeRegistry (NEW)
│       │   │   ├── token/
│       │   │   └── widgets/
│       │   └── assets/                 ← Generated by Style Dictionary
│       └── test/                       ← Widget tests (NEW)
├── apps/
│   └── mobile_flutter/
├── melos.yaml                          ← Dart monorepo tool (NEW)
└── pubspec.yaml
```

---

## Priority Roadmap

Ordered by impact and effort:

| Priority | Suggestion                     | Effort | Impact | Reason                                                  |
| -------- | ------------------------------ | ------ | ------ | ------------------------------------------------------- |
| **P0**   | Add tests for theme engine     | Low    | High   | Prevents token/CSS regressions that break all consumers |
| **P0**   | Add Changesets for versioning  | Low    | High   | Required before any real publishing to npm              |
| **P1**   | Add Turborepo                  | Low    | Medium | Faster builds, automatic parallelism, caching           |
| **P1**   | Add `exports` field            | Low    | Medium | 5-minute fix that prevents future bundler issues        |
| **P1**   | Add ESLint + Prettier          | Low    | Medium | One-time setup with lasting code quality benefits       |
| **P2**   | Separate Flutter repo          | Medium | High   | Eliminates toolchain friction and stale-token risk      |
| **P2**   | Align React styling to classes | Medium | Medium | Consistency + better consumer customization             |
| **P2**   | Create Flutter theme engine    | Medium | Medium | Feature parity across platforms                         |
| **P3**   | Adopt DTCG token format        | Medium | Medium | Enables design tool integration and Style Dictionary    |
| **P3**   | Add Storybook/Histoire         | Medium | Medium | Discoverability + visual regression testing             |

---

## Appendix: How to Maintain Component Consistency Across Separate Repos

> "If repos are separated per platform, how do you keep components in sync?"

This is the most common concern when splitting a multi-platform design system. The answer: **you share a specification, not code.** Code cannot be shared across platforms anyway — a React component and a Flutter widget have zero shared syntax. What _can_ be shared is the contract that defines what each component should look like and how it should behave.

Here's how production design systems solve this at scale:

---

### Strategy 1: Shared Component Specification (The Contract Layer)

Create a **platform-agnostic spec** that lives in its own repo (or a `specs/` folder in the tokens repo). Each platform repo implements against this spec.

```
btech-specs/                          ← The single source of truth
├── components/
│   ├── button.spec.yaml
│   ├── badge.spec.yaml
│   ├── input.spec.yaml
│   ├── tooltip.spec.yaml
│   └── typography.spec.yaml
├── tokens/
│   ├── base.json
│   └── tenants/
│       ├── tenant-a.json
│       └── tenant-b.json
└── README.md
```

**Example `button.spec.yaml`:**

```yaml
name: Button
description: Primary action trigger element

props:
  label:
    type: string
    required: true
    description: Button text content

  variant:
    type: enum
    values: [primary, secondary, outline, ghost]
    default: primary
    description: Visual style variant

  size:
    type: enum
    values: [sm, md, lg]
    default: md
    description: Size preset

  disabled:
    type: boolean
    default: false

  onPress:
    type: callback
    description: Triggered on tap/click

visual:
  primary:
    background: "{color.primary}"
    text: "{color.text.inverse}"
    border: none
    hover: "darken background 10%"
    active: "darken background 20%"

  secondary:
    background: "{color.secondary}"
    text: "{color.text.inverse}"
    border: none

  outline:
    background: transparent
    text: "{color.primary}"
    border: "1px solid {color.primary}"

  ghost:
    background: transparent
    text: "{color.primary}"
    border: none

sizing:
  sm:
    padding: "{spacing.xs} {spacing.sm}"
    font-size: "{font.size.sm}"
  md:
    padding: "{spacing.sm} {spacing.md}"
    font-size: "{font.size.md}"
  lg:
    padding: "{spacing.md} {spacing.lg}"
    font-size: "{font.size.lg}"

states:
  - default
  - hover (web only)
  - pressed/active
  - focused
  - disabled (opacity 0.5, no pointer events)

accessibility:
  role: button
  aria-disabled: reflects disabled prop
  keyboard: Enter and Space trigger onPress
```

**Why YAML/JSON specs work:**

- Designers and developers can both read and review them
- They are diffable in PRs — changes to the spec are visible before implementation
- They can be validated programmatically (CI checks that all platforms implement all required props)
- They serve as documentation automatically

**Each platform repo then implements against this spec:**

| Spec Field                      | React Implementation             | Flutter Implementation       |
| ------------------------------- | -------------------------------- | ---------------------------- |
| `variant: primary`              | `className="btech-btn--primary"` | `BTechButtonVariant.primary` |
| `background: "{color.primary}"` | `var(--color-primary)`           | `token.color.primary`        |
| `size: sm`                      | `className="btech-btn--sm"`      | `BTechButtonSize.sm`         |
| `onPress`                       | `onClick` prop                   | `onPressed` prop             |
| `hover`                         | CSS `:hover` pseudo-class        | N/A (no hover on mobile)     |

---

### Strategy 2: Design Tokens as the Shared Artifact

This is what you're already doing partially. The key improvement is to **publish tokens as a versioned artifact** that all platform repos depend on:

```
┌─────────────────────────────────┐
│     @btech/design-tokens        │  ← Published to npm / artifact registry
│     (versioned, immutable)      │
└──────────┬──────────┬───────────┘
           │          │
     npm install    CI fetches JSON
           │          │
    ┌──────▼──────┐  ┌▼──────────────┐
    │ btech-web   │  │ btech-flutter │
    │ (React/Vue) │  │ (Dart)        │
    └─────────────┘  └───────────────┘
```

**How tokens flow to Flutter without the copy script:**

```yaml
# btech-flutter CI pipeline
steps:
  - name: Fetch design tokens
    run: |
      # Option A: From npm
      npm pack @btech/design-tokens@latest --pack-destination ./tmp
      tar -xzf ./tmp/btech-design-tokens-*.tgz
      cp package/dist/*.json packages/ui_flutter/lib/assets/

      # Option B: From GitHub Release artifact
      gh release download latest --repo btech/design-tokens --pattern '*.json' --dir packages/ui_flutter/lib/assets/

      # Option C: From a shared git submodule
      git submodule update --init tokens
      cp tokens/dist/*.json packages/ui_flutter/lib/assets/
```

**Why this is better than the current copy script:**

- **Versioned.** Flutter pins to `@btech/design-tokens@2.1.0` — you know exactly which tokens are in which mobile build.
- **Explicit dependency.** If tokens aren't fetched, the build fails loudly instead of using stale files silently.
- **Independent release.** You can ship a web token update without forcing a Flutter release, and vice versa.

---

### Strategy 3: Visual Regression Testing Across Platforms

Even with shared specs and tokens, implementations can visually drift. The solution is **cross-platform screenshot comparison**:

```
Component Spec: Button (primary, md)
    │
    ├── Web Screenshot (Chromatic/Playwright)
    │   └── 📸 button-primary-md-web.png
    │
    ├── Flutter Screenshot (golden test)
    │   └── 📸 button-primary-md-flutter.png
    │
    └── CI Comparison Step
        └── Compare screenshots, flag visual drift > threshold
```

**For Web — Playwright or Chromatic:**

```typescript
// web: e2e/button.spec.ts
test("Button primary md matches spec", async ({ page }) => {
  await page.goto("/storybook/button--primary");
  await expect(page.locator(".btech-btn")).toHaveScreenshot(
    "button-primary-md.png",
  );
});
```

**For Flutter — Golden Tests (built-in):**

```dart
// flutter: test/widgets/button_golden_test.dart
testWidgets('Button primary md matches spec', (tester) async {
  final token = await TokenLoader.load('base');

  await tester.pumpWidget(
    BTechTheme(
      token: token,
      child: MaterialApp(
        home: Scaffold(
          body: BTechButton(
            label: 'Click me',
            variant: BTechButtonVariant.primary,
            size: BTechButtonSize.md,
          ),
        ),
      ),
    ),
  );

  await expectLater(
    find.byType(BTechButton),
    matchesGoldenFile('goldens/button-primary-md.png'),
  );
});
```

**Cross-platform comparison in CI:**

```yaml
# .github/workflows/visual-consistency.yml
name: Cross-Platform Visual Check
on:
  workflow_run:
    workflows: ["Web Tests", "Flutter Tests"]
    types: [completed]

jobs:
  compare:
    runs-on: ubuntu-latest
    steps:
      - name: Download web screenshots
        uses: actions/download-artifact@v4
        with:
          name: web-screenshots
          path: ./screenshots/web

      - name: Download flutter goldens
        uses: actions/download-artifact@v4
        with:
          name: flutter-goldens
          path: ./screenshots/flutter

      - name: Compare cross-platform
        run: |
          # Use pixelmatch, ImageMagick, or a custom tool
          for component in button badge input typography; do
            magick compare \
              ./screenshots/web/${component}-primary-md.png \
              ./screenshots/flutter/${component}-primary-md.png \
              -metric RMSE \
              ./screenshots/diff/${component}-diff.png 2>&1
          done
```

This won't be pixel-perfect (web renders with CSS, Flutter with Skia) — but it catches major drift like wrong colors, missing padding, or broken layouts.

---

### Strategy 4: Shared CI Validation Pipeline

Create a CI workflow that validates all platforms implement the spec completely:

```yaml
# .github/workflows/spec-compliance.yml
name: Spec Compliance Check
on:
  push:
    paths: ["specs/components/**"]
  schedule:
    - cron: "0 9 * * 1" # Weekly Monday check

jobs:
  check-compliance:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout specs
        uses: actions/checkout@v4
        with:
          repository: btech/specs

      - name: Checkout web
        uses: actions/checkout@v4
        with:
          repository: btech/web
          path: ./web

      - name: Checkout flutter
        uses: actions/checkout@v4
        with:
          repository: btech/flutter
          path: ./flutter

      - name: Validate component coverage
        run: |
          node scripts/check-compliance.js \
            --specs ./specs/components \
            --web ./web/packages/ui-react/src \
            --flutter ./flutter/packages/ui_flutter/lib/src/widgets
```

**Example `check-compliance.js` output:**

```
✅ Button     — React: all props ✓  |  Flutter: all props ✓
✅ Badge      — React: all props ✓  |  Flutter: all props ✓
⚠️  Input     — React: all props ✓  |  Flutter: missing "hint" prop
❌ Tooltip    — React: all props ✓  |  Flutter: NOT IMPLEMENTED
```

---

### Strategy 5: Shared Figma Source as the Visual Spec

If your team uses Figma, the design file itself can serve as the visual specification:

```
Figma (design source of truth)
    │
    ├── Figma Tokens Plugin → exports DTCG JSON
    │   └── Published as @btech/design-tokens
    │
    ├── Figma Component Specs → defines visual behavior
    │   ├── Auto Layout = padding/gap values
    │   ├── Variants = component API (size, variant)
    │   └── Annotations = interaction notes
    │
    ├── Web team reads Figma → implements in React/Vue
    └── Mobile team reads Figma → implements in Flutter
```

This is how most design systems actually work in practice — Figma is the "spec repo" and the design file is the contract.

---

### Putting It All Together: Recommended Setup for BTech

```
btech-specs/  (or a folder in design-tokens repo)
├── components/*.spec.yaml       ← Component contracts
├── tokens/                      ← DTCG design tokens (source of truth)
└── scripts/check-compliance.js  ← Validates all platforms match spec

@btech/design-tokens  (npm package)
├── Published to npm on every merge to main
└── Consumed by both web and flutter repos as a dependency

btech-web/  (Yarn + Turborepo)
├── packages/ui-react/
├── packages/ui-vue/
├── packages/theme-engine-web/
├── CI: build → test → visual snapshot → publish
└── Depends on: @btech/design-tokens@^2.x

btech-flutter/  (Melos)
├── packages/ui_flutter/
├── CI: fetch tokens → build → golden test → publish
└── Depends on: @btech/design-tokens (fetched in CI)

Cross-Platform CI:
├── Weekly spec compliance check
├── Visual diff comparison (web screenshots vs flutter goldens)
└── Token version alignment check
```

**The consistency layers, from strongest to weakest:**

| Layer                   | What It Ensures                         | Automated?                          |
| ----------------------- | --------------------------------------- | ----------------------------------- |
| Shared design tokens    | Same colors, spacing, typography values | Yes — same JSON consumed everywhere |
| Component spec files    | Same props, variants, sizes, states     | Yes — CI checks compliance          |
| Visual regression tests | Same visual output                      | Semi — screenshots compared in CI   |
| Figma source            | Same design intent                      | No — human review needed            |
| Code review             | Same implementation quality             | No — human judgment                 |

**The key insight: you don't need shared code to have consistency. You need shared contracts and automated verification.**

---

---

## Appendix: Shadcn-Style CLI for Selective Component Installation

### The Problem

The standard npm package approach (`npm install @zxc-tess/ui-react`) installs ALL components even if the consumer only needs Button. While tree-shaking removes unused code from production bundles, developers still see all components in autocomplete, and cannot modify component source code without forking the package.

### The Shadcn Model

Instead of importing from `node_modules`, a CLI copies component source code directly into the consumer's project. The consumer owns the code and can modify it freely.

```
# Traditional (npm package)
npm install @zxc-tess/ui-react
import { Button } from '@zxc-tess/ui-react';   # locked in node_modules

# Shadcn-style (CLI copy)
npx @zxc-tess/cli add button
import { Button } from '@/components/ui/button';  # editable in your project
```

### Architecture

```
packages/cli/
├── package.json                  ← Published as @zxc-tess/cli
├── tsconfig.json
├── src/
│   ├── index.ts                  ← CLI entry (bin: asd-ui)
│   ├── commands/
│   │   ├── init.ts               ← Setup project config + base CSS
│   │   ├── add.ts                ← Copy component into user's project
│   │   ├── list.ts               ← List available components
│   │   └── diff.ts               ← Show what changed since last add
│   ├── registry.ts               ← Component metadata + file contents
│   └── utils/
│       ├── config.ts             ← Read/write components.json
│       └── logger.ts             ← Colored console output
└── registry/
    ├── styles.css                ← Base component styles
    ├── button.react.tsx
    ├── button.vue.vue
    ├── badge.react.tsx
    ├── badge.vue.vue
    ├── typography.react.tsx
    ├── typography.vue.vue
    ├── input.react.tsx
    ├── input.vue.vue
    ├── tooltip.react.tsx
    └── tooltip.vue.vue
```

### User Flow

```bash
# 1. Init project
npx @zxc-tess/cli init
# → Creates components.json config
# → Copies base styles.css

# 2. Add only what you need
npx @zxc-tess/cli add button badge
# → Copies button.tsx + badge.tsx to src/components/ui/

# 3. List available components
npx @zxc-tess/cli list
# → Shows all components and which are installed

# 4. Check for updates
npx @zxc-tess/cli diff button
# → Shows diff between your version and latest
```

### Comparison: When to Use Which

| Factor | npm Package (`@zxc-tess/ui-react`) | CLI (`@zxc-tess/cli add`) |
|--------|-----------------------------------|--------------------------|
| Speed to start | Faster (one install) | Slightly slower (init + add) |
| Customization | Props/CSS only | Full source editing |
| Updates | `npm update` (automatic) | `npx cli diff` (manual) |
| Bundle size | Tree-shaking handles it | Only installed files exist |
| Best for | Consuming as-is | Heavy customization needs |
| Component count sweet spot | Any | 20+ components |

**Both models can coexist.** The npm package serves consumers who want convenience; the CLI serves consumers who want control.

---

### Real-World References (Public and Accessible)

Since the Material Design repos I mentioned earlier may not be accessible, here are fully public references you can study:

#### 1. Design Token Specification

- **W3C Design Tokens Community Group**
  - Spec: https://design-tokens.github.io/community-group/format/
  - The emerging standard for token interchange format (DTCG)
  - Explains `$type`, `$value`, `$description` fields

- **Style Dictionary by Amazon**
  - Repo: https://github.com/amzn/style-dictionary
  - Docs: https://amzn.github.io/style-dictionary
  - Transforms one token source into CSS, iOS, Android, Flutter outputs
  - This is the most widely used token build tool

#### 2. Multi-Platform Design Systems (Public Repos)

- **Orbit by Kiwi.com** (React + React Native + Flutter)
  - React: https://github.com/kiwicom/orbit
  - They maintain separate packages per platform but share tokens
  - Good example of a design system that spans web and mobile

- **Primer by GitHub** (React + Rails + Figma)
  - Repo: https://github.com/primer/primitives (design tokens)
  - Repo: https://github.com/primer/react (React components)
  - Tokens are a separate published package consumed by component repos
  - Excellent example of the "tokens as shared artifact" pattern

- **Paste by Twilio** (React, with shared tokens)
  - Repo: https://github.com/twilio-labs/paste
  - Uses a monorepo with Changesets + Turborepo
  - Good reference for your web monorepo tooling

#### 3. Monorepo Tooling

- **Turborepo**
  - Docs: https://turbo.build/repo/docs
  - Examples: https://github.com/vercel/turborepo/tree/main/examples
  - See the "design-system" example for a setup similar to yours

- **Melos (Dart/Flutter monorepo)**
  - Docs: https://melos.invertase.dev
  - Used by: FlutterFire, Plus Plugins, and many Google packages
  - Repo: https://github.com/nicolo-ribaudo/melos

- **Changesets**
  - Repo: https://github.com/changesets/changesets
  - Docs: https://github.com/changesets/changesets/blob/main/docs/intro-to-using-changesets.md
  - Used by: Chakra UI, Radix, Turborepo itself

#### 4. Flutter Golden Testing

- **Flutter Golden Toolkit**
  - Repo: https://github.com/nicolo-ribaudo/golden_toolkit
  - Makes golden (screenshot) testing easier in Flutter
  - Useful for visual regression testing on the mobile side

#### 5. Component Specification Patterns

- **Open UI** (Community component spec initiative)
  - Website: https://open-ui.org
  - Defines standard component behaviors across platforms
  - Good model for how to write your own `button.spec.yaml`

- **Headless UI Patterns**
  - Headless UI: https://github.com/tailwindlabs/headlessui
  - Shows how to define component behavior (logic/states) separately from rendering
  - Useful mental model for platform-agnostic component specs

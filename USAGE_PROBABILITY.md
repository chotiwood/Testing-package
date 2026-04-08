# Usage Probability & Test Cases

> How consumers will use `@asd/design-tokens`, `@asd/theme-engine-web`, `@asd/ui-react`, `@asd/ui-vue`, and `ui_flutter` — ranked by real-world probability.

---

## Table of Contents

- [Package Combination Matrix](#package-combination-matrix)
- [Usage Scenarios (Ranked by Probability)](#usage-scenarios-ranked-by-probability)
  - [P1: Single-Framework Single-Tenant](#p1-single-framework-single-tenant)
  - [P2: Single-Framework Multi-Tenant](#p2-single-framework-multi-tenant)
  - [P3: Multi-Framework Same Tenant](#p3-multi-framework-same-tenant)
  - [P4: Multi-Framework Multi-Tenant](#p4-multi-framework-multi-tenant)
  - [P5: Runtime Tenant Switching](#p5-runtime-tenant-switching)
  - [P6: Token-Only Consumption](#p6-token-only-consumption)
  - [P7: Theme Engine Direct Usage](#p7-theme-engine-direct-usage)
  - [P8: Extend with Custom Components](#p8-extend-with-custom-components)
  - [P9: Cross-Platform Parity Testing](#p9-cross-platform-parity-testing)
  - [P10: Token Override at Consumer Level](#p10-token-override-at-consumer-level)
- [Test Cases per Scenario](#test-cases-per-scenario)

---

## Package Combination Matrix

| Packages Installed | Use Case | Probability |
|---|---|---|
| `ui-react` + `design-tokens` | React app, one tenant | Very High (40%) |
| `ui-vue` + `design-tokens` | Vue app, one tenant | Very High (30%) |
| `ui-react` + `design-tokens` + multiple tenant JSONs | React app, multi-tenant | High (10%) |
| `ui-vue` + `design-tokens` + multiple tenant JSONs | Vue app, multi-tenant | High (8%) |
| `ui-react` + `ui-vue` + `design-tokens` | Monorepo with both frameworks | Medium (5%) |
| `ui_flutter` + `design-tokens` (copied assets) | Flutter mobile only | Medium (3%) |
| `ui-react` + `ui-vue` + `ui_flutter` + `design-tokens` | Full cross-platform | Low (2%) |
| `design-tokens` only | Custom components, own framework | Low (1%) |
| `theme-engine-web` + `design-tokens` | Custom theme integration, no components | Very Low (1%) |

---

## Usage Scenarios (Ranked by Probability)

---

### P1: Single-Framework Single-Tenant
**Probability: 70% of all consumers**

The most common case. A team installs one UI library and one tenant's tokens.

**Install:**

```bash
yarn add @asd/ui-react @asd/design-tokens
```

**Usage:**

```tsx
// app/main.tsx
import {
  registerTheme,
  loadTheme,
  ThemeProvider,
  Button,
  Typography,
  Input,
  type DesignTokens,
} from '@asd/ui-react';
import '@asd/ui-react/styles.css';

import baseTokens from '@asd/design-tokens/dist/base.json';

registerTheme('base', baseTokens as unknown as DesignTokens);
const tokens = loadTheme('base');

function App() {
  return (
    <ThemeProvider tokens={tokens} tenantId="base">
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get Started</Button>
      <Input label="Email" placeholder="you@company.com" />
    </ThemeProvider>
  );
}
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 1.1 | Install `@asd/ui-react` + `@asd/design-tokens` in a fresh project | No peer dependency warnings. Both packages resolve correctly. |
| 1.2 | Import all components from `@asd/ui-react` | All named exports exist: `Button`, `Badge`, `Typography`, `Input`, `Tooltip`, `ThemeProvider`, `useTheme`. |
| 1.3 | Import token JSON `@asd/design-tokens/dist/base.json` | JSON file resolves. Contains `color`, `font`, `spacing`, `radius`, `shadow`, `transition` keys. |
| 1.4 | `registerTheme('base', tokens)` then `loadTheme('base')` | Returns the same token object. No errors. |
| 1.5 | Render `<ThemeProvider>` with tokens | Container div has CSS custom properties applied (`--color-primary`, `--font-size-md`, etc.). |
| 1.6 | Render `<Button variant="primary">` inside ThemeProvider | Button has class `asd-btn asd-btn--primary asd-btn--md`. Background color matches `--color-primary`. |
| 1.7 | Render `<Button variant="outline" size="lg">` | Classes: `asd-btn asd-btn--outline asd-btn--lg`. Border is visible, background is transparent. |
| 1.8 | Render `<Typography variant="h1">` | Renders as `<h1>` tag. Font size matches `--font-size-xxxl` (40px). |
| 1.9 | Render `<Typography variant="caption">` | Renders as `<span>`. Color is `--color-text-secondary`. |
| 1.10 | Render `<Badge variant="success" size="sm">` | Green background, white text, pill shape (full radius). |
| 1.11 | Render `<Input label="Name" error="Required">` | Label turns red. Border turns red. Helper text shows "Required" in red. |
| 1.12 | Render `<Input disabled>` | Gray background, `cursor: not-allowed`, input is non-interactive. |
| 1.13 | Render `<Tooltip content="Help" position="top">` | Tooltip appears above on hover, arrow points down. |
| 1.14 | `useTheme()` inside ThemeProvider | Returns `{ tokens, tenantId }` matching provided values. |
| 1.15 | `useTheme()` outside ThemeProvider | Throws `"useTheme must be used within a <ThemeProvider>"`. |
| 1.16 | `import '@asd/ui-react/styles.css'` | CSS file loads. All `.asd-btn`, `.asd-badge`, `.asd-typo`, `.asd-input`, `.asd-tooltip` classes are defined. |
| 1.17 | Same tests repeated for `@asd/ui-vue` | Vue equivalents work identically. |

---

### P2: Single-Framework Multi-Tenant
**Probability: 18% of all consumers**

A SaaS platform with multiple branded clients. One framework, multiple tenants switched at runtime or per-deployment.

**Install:**

```bash
yarn add @asd/ui-react @asd/design-tokens
```

**Usage:**

```tsx
import {
  registerTheme,
  loadTheme,
  getRegisteredTenants,
  ThemeProvider,
  Button,
  type DesignTokens,
} from '@asd/ui-react';
import '@asd/ui-react/styles.css';

import baseTokens from '@asd/design-tokens/dist/base.json';
import tenantATokens from '@asd/design-tokens/dist/tenant-a.json';
import tenantBTokens from '@asd/design-tokens/dist/tenant-b.json';

// Register all tenants at startup
registerTheme('base', baseTokens as unknown as DesignTokens);
registerTheme('tenant-a', tenantATokens as unknown as DesignTokens);
registerTheme('tenant-b', tenantBTokens as unknown as DesignTokens);

function App() {
  const [tenantId, setTenantId] = useState('tenant-a');
  const tokens = useMemo(() => loadTheme(tenantId), [tenantId]);

  return (
    <ThemeProvider tokens={tokens} tenantId={tenantId}>
      {/* Tenant switcher */}
      <select onChange={(e) => setTenantId(e.target.value)}>
        {getRegisteredTenants().map((t) => (
          <option key={t}>{t}</option>
        ))}
      </select>

      {/* Same components, different branding */}
      <Button variant="primary">Branded Button</Button>
    </ThemeProvider>
  );
}
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 2.1 | Register 3 tenants (`base`, `tenant-a`, `tenant-b`) | `getRegisteredTenants()` returns all 3 IDs. |
| 2.2 | `loadTheme('tenant-a')` | Returns tenant-a tokens. `color.primary` = `#E53935` (red). |
| 2.3 | `loadTheme('tenant-b')` | Returns tenant-b tokens. `color.primary` = `#1565C0` (blue). |
| 2.4 | `loadTheme('base')` | Returns base tokens. `color.primary` = `#000000` (black). |
| 2.5 | `loadTheme('nonexistent')` with base registered | Falls back to base tokens. No error. |
| 2.6 | Switch tenant from `tenant-a` to `tenant-b` at runtime | CSS variables update. `--color-primary` changes from `#E53935` to `#1565C0`. Button color changes immediately. |
| 2.7 | Tenant-a overrides only `color.primary`, `color.secondary`, `font.family.primary` | All other tokens (spacing, radius, shadow, etc.) inherit from base. Merged output is a complete token set. |
| 2.8 | Render Button under tenant-a, then switch to tenant-b | Button background transitions from red (#E53935) to blue (#1565C0). Font family changes from Inter to Roboto. |
| 2.9 | Typography font changes per tenant | Tenant-a = Inter. Tenant-b = Roboto. Base = system-ui. All headings reflect the correct family. |
| 2.10 | Error/success/warning colors stay consistent across tenants | `--color-error` is `#D32F2F` in all tenants (not overridden). Verified in Badge error variant. |
| 2.11 | Multiple ThemeProviders with different tenants (nested or sibling) | Each subtree gets its own tenant's CSS variables. Components in each subtree render with the correct brand. |
| 2.12 | Tenant determined by URL (e.g., subdomain) | `tenant-a.app.com` loads tenant-a tokens. `tenant-b.app.com` loads tenant-b tokens. Same deployed build. |

---

### P3: Multi-Framework Same Tenant
**Probability: 5% of all consumers**

A company with both React and Vue apps (or migrating from one to another) that need the same brand.

**Install (React app):**

```bash
yarn add @asd/ui-react @asd/design-tokens
```

**Install (Vue app, separate project or monorepo workspace):**

```bash
yarn add @asd/ui-vue @asd/design-tokens
```

**Verification:**

```tsx
// React app
import baseTokens from '@asd/design-tokens/dist/tenant-a.json';
// Button renders with #E53935 primary, Inter font, 8px md radius
```

```vue
<!-- Vue app -->
<script setup>
import baseTokens from '@asd/design-tokens/dist/tenant-a.json';
// Button renders with #E53935 primary, Inter font, 8px md radius
</script>
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 3.1 | Same token file used in React and Vue apps | Both apps produce identical CSS variables from the same JSON input. |
| 3.2 | Button primary variant — React vs. Vue | Same visual output: same background color, same padding, same border-radius, same font. |
| 3.3 | Typography h1 variant — React vs. Vue | Same font-size (40px), same font-weight (700), same line-height (1.2). |
| 3.4 | Badge success variant — React vs. Vue | Same green background, same white text, same pill shape. |
| 3.5 | Input with error state — React vs. Vue | Same red border, same red label, same red helper text. |
| 3.6 | Tooltip positioning (top) — React vs. Vue | Arrow points down, tooltip centered above trigger in both frameworks. |
| 3.7 | CSS class names match across frameworks | React: `asd-btn asd-btn--primary asd-btn--md`. Vue: `asd-btn asd-btn--primary asd-btn--md`. Identical. |
| 3.8 | Shared stylesheet between frameworks | A consumer using both React and Vue in a micro-frontend can share one token provider. CSS variables cascade to both. |
| 3.9 | Theme engine functions are re-exported from both packages | `registerTheme`, `loadTheme`, `deepMerge`, `tokensToCssVars` available from both `@asd/ui-react` and `@asd/ui-vue`. |
| 3.10 | Component prop API parity | Both frameworks: `variant` accepts `primary\|secondary\|outline\|ghost`. `size` accepts `sm\|md\|lg`. Same defaults. |

---

### P4: Multi-Framework Multi-Tenant
**Probability: 2% of all consumers**

The full architecture use case: multiple frameworks AND multiple tenants. Typical for a SaaS platform with a React admin dashboard, a Vue embeddable widget, and a Flutter mobile app — each serving multiple branded clients.

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 4.1 | React app with tenant-a + Vue widget with tenant-a | Both render identically. Same colors, fonts, spacing. |
| 4.2 | React app with tenant-a + Vue widget with tenant-b | Different brands in each, both correct. React is red (#E53935), Vue is blue (#1565C0). |
| 4.3 | Flutter app with tenant-a | Token loaded from JSON asset. BTechButton uses `token.color.primary` = red. Font = Inter. |
| 4.4 | All 3 frameworks rendering Button primary md with tenant-a | Visual output is equivalent: red background, white text, Inter font, medium padding, md radius. |
| 4.5 | Token change propagates to all frameworks | Change `tenant-a.json` primary to `#FF0000`. Rebuild tokens. React Button = red. Vue Button = red. Flutter Button = red (after asset rebuild). |
| 4.6 | New tenant added (tenant-c) works in all frameworks | Create `tenants/tenant-c.json`. Run `yarn build:tokens`. React, Vue, Flutter all load and render correctly with new tenant. |

---

### P5: Runtime Tenant Switching
**Probability: 10% of multi-tenant consumers**

Used by SaaS platforms where tenant is determined at login or by URL.

**Usage:**

```tsx
// Tenant resolved from auth token or subdomain
const tenantId = user.organization.theme ?? 'base';
const tokens = loadTheme(tenantId);

<ThemeProvider tokens={tokens} tenantId={tenantId}>
  <App />
</ThemeProvider>
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 5.1 | Switch from tenant-a to tenant-b via state change | All CSS variables update. No page reload required. All components re-render with new brand. |
| 5.2 | Switch rapidly between 3 tenants (base -> a -> b -> a) | No memory leaks. No stale CSS variables. Final state matches tenant-a. |
| 5.3 | Nested ThemeProviders with different tenants | Outer provider = tenant-a. Inner provider = tenant-b. Components in inner scope render with tenant-b's colors. Components in outer scope render with tenant-a's colors. |
| 5.4 | Switch tenant while Input is focused | Focus state (border color = primary) updates to new tenant's primary color. No flickering or lost focus. |
| 5.5 | Switch tenant while Tooltip is visible | Tooltip background updates to new tenant's text-primary color. No position jump. |
| 5.6 | `loadTheme('tenant-a')` returns a new reference each call | `useMemo(() => loadTheme(tenantId), [tenantId])` triggers re-render when tenantId changes. |
| 5.7 | Tenant switch in Vue (computed property) | `computed(() => loadTheme(tenantId.value))` reactively updates. ThemeProvider `watch` re-applies tokens. |
| 5.8 | Flutter runtime switch via `setState` | `setState(() => currentToken = ThemeRegistry.load('tenant-b'))`. Entire widget tree rebuilds with new token. |

---

### P6: Token-Only Consumption
**Probability: 1% of consumers**

A team that wants the tokens but builds their own components (e.g., using Tailwind, Styled Components, or a custom framework).

**Install:**

```bash
yarn add @asd/design-tokens
```

**Usage:**

```ts
// Generate Tailwind config from tokens
import baseTokens from '@asd/design-tokens/dist/base.json';

export default {
  theme: {
    colors: {
      primary: baseTokens.color.primary,
      secondary: baseTokens.color.secondary,
      error: baseTokens.color.error,
    },
    spacing: {
      xs: baseTokens.spacing.xs,   // "4px"
      sm: baseTokens.spacing.sm,   // "8px"
      md: baseTokens.spacing.md,   // "16px"
    },
    borderRadius: {
      sm: baseTokens.radius.sm,    // "4px"
      md: baseTokens.radius.md,    // "8px"
      full: baseTokens.radius.full, // "9999px"
    },
  },
};
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 6.1 | Import `@asd/design-tokens/dist/base.json` | JSON has all keys: `color`, `font`, `spacing`, `radius`, `shadow`, `transition`. |
| 6.2 | Import `@asd/design-tokens/dist/tenant-a.json` | JSON is a FULL merged set (not just overrides). Contains all base keys plus tenant-a overrides. |
| 6.3 | Tenant JSON values are correct types | Colors are hex strings. Spacing values are `"Npx"` strings. Font weights are numeric strings. |
| 6.4 | Token JSON is valid for CSS consumption | Every value can be directly used as a CSS property value (`background-color: #E53935`, `padding: 8px`). |
| 6.5 | Token JSON is valid for Tailwind config | Values can be mapped to Tailwind theme without transformation. |
| 6.6 | No package dependency other than the JSON files | `@asd/design-tokens` has zero runtime dependencies. Only JSON files in `dist/`. |

---

### P7: Theme Engine Direct Usage
**Probability: 1% of consumers**

A team that wants the merge + CSS variable engine but builds their own components.

**Install:**

```bash
yarn add @asd/theme-engine-web @asd/design-tokens
```

**Usage:**

```ts
import {
  registerTheme,
  loadTheme,
  deepMerge,
  tokensToCssVars,
  applyTheme,
} from '@asd/theme-engine-web';

import base from '@asd/design-tokens/dist/base.json';

// Custom override (not a tenant file — runtime user preferences)
const userPrefs = { color: { primary: '#6200EA' } };
const merged = deepMerge(base, userPrefs);
const vars = tokensToCssVars(merged);

// Apply to any DOM element
applyTheme(document.body, merged);
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 7.1 | `deepMerge(base, partialOverride)` | Returns complete token set. Override values win. Non-overridden values preserved. |
| 7.2 | `deepMerge` does not mutate inputs | Original `base` object is unchanged after merge. |
| 7.3 | `tokensToCssVars(tokens)` | Returns `{ "--color-primary": "#000000", "--spacing-md": "16px", ... }`. Correct `--` prefix and `-` separators. |
| 7.4 | `tokensToCssVars` deeply nested keys | `font.lineHeight.tight` -> `--font-lineHeight-tight: 1.2`. |
| 7.5 | `applyTheme(element, tokens)` | All CSS vars set on `element.style`. Verified with `getComputedStyle(element).getPropertyValue('--color-primary')`. |
| 7.6 | `clearTheme(element, tokens)` | All CSS vars removed from `element.style`. |
| 7.7 | `registerTheme` + `loadTheme` cycle | Register, load, verify identity. Fallback to base works. Error on empty registry. |
| 7.8 | Theme engine has zero DOM/framework dependency | Can run in Node.js (except `applyTheme`/`clearTheme` which need DOM). Type exports work in any environment. |

---

### P8: Extend with Custom Components
**Probability: 15% of consumers**

Teams that use the provided components plus build additional custom components that consume the same CSS variables.

**Usage:**

```tsx
import { ThemeProvider, Button, useTheme } from '@asd/ui-react';
import '@asd/ui-react/styles.css';

// Custom component using the same CSS variables
function DataTable({ children }: { children: React.ReactNode }) {
  return (
    <table
      style={{
        fontFamily: 'var(--font-family-primary)',
        fontSize: 'var(--font-size-sm)',
        borderCollapse: 'collapse',
        width: '100%',
      }}
    >
      {children}
    </table>
  );
}

function DataCell({ children }: { children: React.ReactNode }) {
  return (
    <td
      style={{
        padding: 'var(--spacing-sm) var(--spacing-md)',
        borderBottom: '1px solid var(--color-text-disabled)',
        color: 'var(--color-text-primary)',
      }}
    >
      {children}
    </td>
  );
}

// Custom component using useTheme for programmatic access
function BrandedHeader() {
  const { tokens, tenantId } = useTheme();
  return (
    <header style={{ backgroundColor: tokens.color.primary }}>
      <img src={`/logos/${tenantId}.svg`} alt="logo" />
    </header>
  );
}
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 8.1 | Custom component reads `var(--color-primary)` | Correct value applied from ThemeProvider's CSS variables. |
| 8.2 | Custom component uses `useTheme()` to access tokens | Returns typed `DesignTokens` object. All properties accessible. |
| 8.3 | Custom component + library component share same theme | `DataTable` and `Button` side by side — same font family, consistent spacing, matching colors. |
| 8.4 | Tenant switch updates custom component | `DataCell` border color changes when tenant switches (if using `--color-text-disabled`). |
| 8.5 | Custom component outside ThemeProvider | CSS variables are undefined — component gets browser defaults. `useTheme()` throws. |
| 8.6 | Custom CSS classes referencing `var(--*)` tokens | Classes defined in consumer's stylesheet that use `--color-primary` update correctly on tenant switch. |
| 8.7 | TypeScript types for DesignTokens available | Consumer can import `type { DesignTokens }` and type-check token access in custom components. |

---

### P9: Cross-Platform Parity Testing
**Probability: applies to teams using 2+ frameworks**

Ensuring components look and behave the same across React, Vue, and Flutter.

**Test Cases:**

| # | Test Case | React | Vue | Flutter | What to Verify |
|---|-----------|-------|-----|---------|----------------|
| 9.1 | Button primary md renders | `<Button>` | `<Button>` | `BTechButton()` | Same background, padding, font-size, border-radius across all 3. |
| 9.2 | Button outline lg renders | `<Button variant="outline" size="lg">` | `<Button variant="outline" size="lg">` | `BTechButton(variant: outline, size: lg)` | Transparent bg, primary-colored border, large padding. |
| 9.3 | Badge success sm renders | `<Badge variant="success" size="sm">` | `<Badge variant="success" size="sm">` | `BTechBadge(variant: success, size: sm)` | Green bg, white text, pill shape, small size. |
| 9.4 | Typography h1 renders | `<Typography variant="h1">` | `<Typography variant="h1">` | `BTechTypography(variant: h1)` | 40px font, bold, tight line-height. |
| 9.5 | Input error state renders | `<Input error="Required">` | `<Input error="Required">` | `BTechInput(error: "Required")` | Red border, red label, red helper text. |
| 9.6 | All components with tenant-a | Red primary color (#E53935), Inter font. Same across all frameworks. |
| 9.7 | All components with tenant-b | Blue primary color (#1565C0), Roboto font. Same across all frameworks. |
| 9.8 | Prop API parity | `variant`, `size` prop names and values are identical across React and Vue. Flutter uses enums but same values. |
| 9.9 | Default values match | Button defaults: `variant="primary"`, `size="md"` in all 3 frameworks. |

---

### P10: Token Override at Consumer Level
**Probability: 5% of consumers**

A consumer who uses the design system but needs to override specific tokens without creating a full tenant file.

**Usage:**

```tsx
import { registerTheme, loadTheme, deepMerge, ThemeProvider, type DesignTokens } from '@asd/ui-react';
import baseTokens from '@asd/design-tokens/dist/tenant-a.json';

// Consumer-level override on top of tenant tokens
const customOverrides = {
  radius: {
    sm: '0px',
    md: '0px',
    lg: '0px',
    xl: '0px',
    full: '0px',
  },
};

const customTokens = deepMerge(baseTokens, customOverrides) as unknown as DesignTokens;
registerTheme('custom', customTokens);

function App() {
  const tokens = loadTheme('custom');
  return (
    <ThemeProvider tokens={tokens} tenantId="custom">
      {/* All buttons, badges, inputs now have square corners */}
    </ThemeProvider>
  );
}
```

**Test Cases:**

| # | Test Case | What to Verify |
|---|-----------|----------------|
| 10.1 | `deepMerge(tenantTokens, { radius: { md: '0px' } })` | All tokens preserved. Only `radius.md` overridden. |
| 10.2 | Consumer override applied via ThemeProvider | `--radius-md` CSS variable = `0px`. Button renders with square corners. |
| 10.3 | Override only `color.primary` in consumer | All other colors, fonts, spacing unchanged. Only primary color is different. |
| 10.4 | Nested merge: base -> tenant -> consumer override | 3-level merge produces correct final values. Consumer overrides win over tenant. Tenant wins over base. |
| 10.5 | Override produces valid tokens for Flutter too | Same JSON structure works with `BTechToken.fromJson()`. |

---

## Complete Test Matrix

### By Component

| Component | Variants to Test | Sizes to Test | States to Test |
|-----------|-----------------|---------------|----------------|
| **Button** | `primary`, `secondary`, `outline`, `ghost` | `sm`, `md`, `lg` | default, hover, active, disabled |
| **Badge** | `default`, `primary`, `success`, `warning`, `error` | `sm`, `md`, `lg` | default |
| **Typography** | `h1`-`h6`, `body1`, `body2`, `caption` | n/a | default |
| **Input** | n/a | `sm`, `md`, `lg` | default, focused, error, disabled, with hint, with label |
| **Tooltip** | n/a | n/a | top, bottom, left, right positions; visible, hidden |

### By Tenant

| Tenant | Primary | Secondary | Font | What Changes Visually |
|--------|---------|-----------|------|-----------------------|
| `base` | #000000 (black) | #666666 (gray) | system-ui | Default, neutral look |
| `tenant-a` | #E53935 (red) | #C62828 (dark red) | Inter | Red-branded buttons/badges, Inter typography |
| `tenant-b` | #1565C0 (blue) | #0D47A1 (dark blue) | Roboto | Blue-branded buttons/badges, Roboto typography |

### By Framework

| Test | React | Vue | Flutter |
|------|-------|-----|---------|
| Component renders | JSX + className | `<template>` + scoped CSS | Widget tree |
| Theme applied | `applyTheme()` on ref div | `applyTheme()` on template ref | `BTechTheme` InheritedWidget |
| Theme access | `useTheme()` hook | `useTheme()` composable | `BTechTheme.of(context)` |
| Tenant switch | `useState` + `useMemo` | `ref` + `computed` | `setState` + `ThemeRegistry.load()` |
| CSS approach | CSS classes (`.asd-btn`) | Scoped CSS (`.asd-btn`) | Dart inline `TextStyle`/`BoxDecoration` |

### Automated Test Count Summary

| Category | # of Test Cases | Priority |
|----------|----------------|----------|
| P1: Single-Framework Single-Tenant | 17 | Must-pass |
| P2: Single-Framework Multi-Tenant | 12 | Must-pass |
| P3: Multi-Framework Same Tenant | 10 | High |
| P4: Multi-Framework Multi-Tenant | 6 | High |
| P5: Runtime Tenant Switching | 8 | High |
| P6: Token-Only Consumption | 6 | Medium |
| P7: Theme Engine Direct Usage | 8 | Medium |
| P8: Extend with Custom Components | 7 | Medium |
| P9: Cross-Platform Parity | 9 | Medium |
| P10: Token Override at Consumer Level | 5 | Medium |
| **Total** | **88** | |

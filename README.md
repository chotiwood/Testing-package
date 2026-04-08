# ASD Design System

Multi-framework, multi-tenant design system monorepo. One set of design tokens, three UI frameworks (React, Vue, Flutter), unlimited tenants.

## Published Packages

| Package | Description | Install |
|---------|-------------|---------|
| `@zxc-tess/design-tokens` | Multi-tenant design tokens (JSON) | Required |
| `@zxc-tess/ui-react` | React component library | Pick one |
| `@zxc-tess/ui-vue` | Vue 3 component library | Pick one |
| `@zxc-tess/theme-engine-web` | Framework-agnostic theme engine | Auto-bundled into UI packages |

## Quick Start

### React

```bash
yarn add @zxc-tess/ui-react @zxc-tess/design-tokens
```

```tsx
import {
  registerTheme,
  loadTheme,
  ThemeProvider,
  Button,
  Badge,
  Input,
  Tooltip,
  Typography,
  type DesignTokens,
} from '@zxc-tess/ui-react';

import baseTokens from '@zxc-tess/design-tokens/dist/base.json';
import tenantTokens from '@zxc-tess/design-tokens/dist/tenant-a.json';

// Register tokens once at app startup
registerTheme('base', baseTokens as unknown as DesignTokens);
registerTheme('tenant-a', tenantTokens as unknown as DesignTokens);

function App() {
  const tokens = loadTheme('tenant-a');

  return (
    <ThemeProvider tokens={tokens} tenantId="tenant-a">
      <Button variant="primary">Click me</Button>
      <Badge variant="success">Active</Badge>
      <Input label="Email" placeholder="you@example.com" />
    </ThemeProvider>
  );
}
```

### Vue 3

```bash
yarn add @zxc-tess/ui-vue @zxc-tess/design-tokens
```

```vue
<script setup lang="ts">
import {
  registerTheme,
  loadTheme,
  ThemeProvider,
  Button,
  Badge,
  Input,
  type DesignTokens,
} from '@zxc-tess/ui-vue';

import baseTokens from '@zxc-tess/design-tokens/dist/base.json';
import tenantTokens from '@zxc-tess/design-tokens/dist/tenant-a.json';

registerTheme('base', baseTokens as unknown as DesignTokens);
registerTheme('tenant-a', tenantTokens as unknown as DesignTokens);

const tokens = loadTheme('tenant-a');
</script>

<template>
  <ThemeProvider :tokens="tokens" tenant-id="tenant-a">
    <Button variant="primary">Click me</Button>
    <Badge variant="success">Active</Badge>
    <Input label="Email" placeholder="you@example.com" />
  </ThemeProvider>
</template>
```

### Flutter

Add to `pubspec.yaml`:

```yaml
dependencies:
  ui_flutter:
    git:
      url: https://github.com/your-org/asd-monorepo.git
      path: packages/ui-flutter
```

```dart
import 'package:ui_flutter/ui_flutter.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // Load and register tokens
  final base = await TokenLoader.load('base');
  final tenantA = await TokenLoader.load('tenant-a');
  ThemeRegistry.register('base', base);
  ThemeRegistry.register('tenant-a', tenantA);

  final token = ThemeRegistry.load('tenant-a');
  runApp(
    BTechTheme(
      token: token,
      child: MaterialApp(home: MyScreen()),
    ),
  );
}

// In widgets:
final token = BTechTheme.of(context);
BTechButton(label: 'Click me', variant: BTechButtonVariant.primary)
BTechBadge(label: 'Active', variant: BTechBadgeVariant.success)
BTechInput(label: 'Email', placeholder: 'you@example.com')
```

## Multi-Tenant Theming

Tenants only override what differs from `base.json`. The build step merges them:

```
base.json:     color.primary = "#000000"
tenant-a.json: color.primary = "#E53935"   <- only overrides
                 | build
dist/tenant-a.json: full merged token set
```

### Runtime Tenant Switching (Web)

```tsx
const [tenant, setTenant] = useState('tenant-a');
const tokens = useMemo(() => loadTheme(tenant), [tenant]);

<ThemeProvider tokens={tokens} tenantId={tenant}>
  {/* All components re-theme instantly */}
</ThemeProvider>
```

### Build-time Tenant (Flutter)

```bash
flutter run --dart-define=TENANT=tenant-a
```

## Adding a New Tenant

1. Create `packages/design-tokens/tenants/tenant-c.json` with only your overrides
2. Run `yarn build:tokens`
3. The merged output appears in `dist/tenant-c.json`
4. Import and register in your app

## Available Components

| Component | React | Vue | Flutter |
|-----------|-------|-----|---------|
| Button | `<Button>` | `<Button>` | `BTechButton` |
| Typography | `<Typography>` | `<Typography>` | `BTechTypography` |
| Badge | `<Badge>` | `<Badge>` | `BTechBadge` |
| Input | `<Input>` | `<Input>` | `BTechInput` |
| Tooltip | `<Tooltip>` | `<Tooltip>` | `BTechTooltip` |

## Development

```bash
yarn install
yarn build                  # Build all packages (via Turborepo)
yarn build:tokens           # Build design tokens only
yarn dev:react              # Start React demo app
yarn dev:vue                # Start Vue demo app
yarn test                   # Run all tests (via Turborepo)
yarn lint                   # Lint all packages
yarn format                 # Format all files with Prettier
```

## Versioning & Publishing

This project uses [Changesets](https://github.com/changesets/changesets) for versioning.

```bash
# After making changes, add a changeset
yarn changeset

# Bump versions and generate changelogs
yarn version

# Build and publish all changed packages
yarn release
```

## Architecture

```
@zxc-tess/design-tokens           -> JSON tokens (base + tenant overrides)
        | build
@zxc-tess/theme-engine-web        -> merge, CSS vars, registry (bundled into UI pkgs)
        | bundled
@zxc-tess/ui-react                -> ThemeProvider + Components + theme engine
@zxc-tess/ui-vue                  -> ThemeProvider + Components + theme engine
ui_flutter (Dart)            -> BTechTheme + ThemeRegistry + Widgets

Build orchestration: Turborepo (parallel builds, caching, dependency graph)
Versioning: Changesets (coordinated version bumps, changelogs)
Formatting: Prettier
```

Consumer only installs **2 packages**: one UI library + design-tokens.

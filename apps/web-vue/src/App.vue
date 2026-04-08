<script setup lang="ts">
import { ref, computed } from 'vue';
import {
  // Theme engine (re-exported from @zxc-tess/ui-vue)
  registerTheme,
  loadTheme,
  getRegisteredTenants,
  type DesignTokens,
  // Components
  ThemeProvider,
  Button,
  Typography,
  Badge,
  Input,
  Tooltip,
} from '@zxc-tess/ui-vue';

import baseTokens from '@zxc-tess/design-tokens/dist/base.json';
import tenantATokens from '@zxc-tess/design-tokens/dist/tenant-a.json';
import tenantBTokens from '@zxc-tess/design-tokens/dist/tenant-b.json';

registerTheme('base', baseTokens as unknown as DesignTokens);
registerTheme('tenant-a', tenantATokens as unknown as DesignTokens);
registerTheme('tenant-b', tenantBTokens as unknown as DesignTokens);

const TENANTS = getRegisteredTenants();
const tenantId = ref<string>('tenant-a');
const tokens = computed(() => loadTheme(tenantId.value));
const inputValue = ref('');
const colorNames = ['primary', 'secondary', 'error', 'success', 'warning', 'background', 'surface'] as const;
</script>

<template>
  <ThemeProvider :tokens="tokens" :tenant-id="tenantId">
    <div style="padding: 32px; max-width: 800px; margin: 0 auto">
      <div style="margin-bottom: 24px; display: flex; align-items: center; gap: 12px">
        <Typography variant="h6" as="label">Tenant:</Typography>
        <select v-model="tenantId" style="padding: 8px 12px; border-radius: 8px; border: 1px solid #ccc; font-size: 14px">
          <option v-for="t in TENANTS" :key="t" :value="t">{{ t }}</option>
        </select>
      </div>

      <section style="margin-bottom: 32px">
        <Typography variant="h1">Design System</Typography>
        <Typography variant="body1" style="margin-top: 8px">
          Multi-tenant theming with shared design tokens. Current tenant: <strong>{{ tenantId }}</strong>
        </Typography>
      </section>

      <section style="margin-bottom: 32px">
        <Typography variant="h3" style="margin-bottom: 16px">Typography</Typography>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <Typography variant="h1">Heading 1</Typography>
          <Typography variant="h2">Heading 2</Typography>
          <Typography variant="h3">Heading 3</Typography>
          <Typography variant="h4">Heading 4</Typography>
          <Typography variant="body1">Body 1 - Regular paragraph text</Typography>
          <Typography variant="caption">Caption - Small helper text</Typography>
        </div>
      </section>

      <section style="margin-bottom: 32px">
        <Typography variant="h3" style="margin-bottom: 16px">Buttons</Typography>
        <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 12px">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div style="display: flex; gap: 12px; align-items: center">
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <section style="margin-bottom: 32px">
        <Typography variant="h3" style="margin-bottom: 16px">Badges</Typography>
        <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-bottom: 12px">
          <Badge variant="default">Default</Badge>
          <Badge variant="primary">Primary</Badge>
          <Badge variant="success">Success</Badge>
          <Badge variant="warning">Warning</Badge>
          <Badge variant="error">Error</Badge>
        </div>
        <div style="display: flex; gap: 8px; align-items: center">
          <Badge size="sm" variant="primary">Small</Badge>
          <Badge size="md" variant="primary">Medium</Badge>
          <Badge size="lg" variant="primary">Large</Badge>
        </div>
      </section>

      <section style="margin-bottom: 32px">
        <Typography variant="h3" style="margin-bottom: 16px">Inputs</Typography>
        <div style="display: flex; flex-direction: column; gap: 16px; max-width: 400px">
          <Input v-model="inputValue" label="Name" placeholder="Enter your name" />
          <Input label="Email" placeholder="you@example.com" hint="We'll never share your email." />
          <Input label="Password" error="Password must be at least 8 characters" />
          <Input label="Disabled" placeholder="Cannot edit" :disabled="true" />
        </div>
      </section>

      <section style="margin-bottom: 32px">
        <Typography variant="h3" style="margin-bottom: 16px">Tooltips</Typography>
        <div style="display: flex; gap: 16px; flex-wrap: wrap; padding: 40px 0">
          <Tooltip content="Tooltip on top" position="top"><Button variant="outline">Top</Button></Tooltip>
          <Tooltip content="Tooltip on bottom" position="bottom"><Button variant="outline">Bottom</Button></Tooltip>
          <Tooltip content="Tooltip on left" position="left"><Button variant="outline">Left</Button></Tooltip>
          <Tooltip content="Tooltip on right" position="right"><Button variant="outline">Right</Button></Tooltip>
        </div>
      </section>

      <section>
        <Typography variant="h3" style="margin-bottom: 16px">Color Tokens</Typography>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 12px">
          <div v-for="name in colorNames" :key="name" style="text-align: center">
            <div :style="{ width: '100%', height: '60px', borderRadius: '8px', backgroundColor: `var(--color-${name})`, border: '1px solid #e0e0e0' }" />
            <Typography variant="caption">{{ name }}</Typography>
          </div>
        </div>
      </section>
    </div>
  </ThemeProvider>
</template>

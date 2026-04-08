import { useState, useMemo } from 'react';
import {
  // Theme engine (re-exported from @zxc-tess/ui-react)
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
} from '@zxc-tess/ui-react';

import baseTokens from '@zxc-tess/design-tokens/dist/base.json';
import tenantATokens from '@zxc-tess/design-tokens/dist/tenant-a.json';
import tenantBTokens from '@zxc-tess/design-tokens/dist/tenant-b.json';

registerTheme('base', baseTokens as unknown as DesignTokens);
registerTheme('tenant-a', tenantATokens as unknown as DesignTokens);
registerTheme('tenant-b', tenantBTokens as unknown as DesignTokens);

const TENANTS = getRegisteredTenants();

export function App() {
  const [tenantId, setTenantId] = useState<string>('tenant-a');
  const tokens = useMemo(() => loadTheme(tenantId), [tenantId]);
  const [inputValue, setInputValue] = useState('');

  return (
    <ThemeProvider tokens={tokens} tenantId={tenantId}>
      <div style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
        {/* Tenant Switcher */}
        <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Typography variant="h6" as="label">Tenant:</Typography>
          <select
            value={tenantId}
            onChange={(e) => setTenantId(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ccc', fontSize: 14 }}
          >
            {TENANTS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h1">Design System</Typography>
          <Typography variant="body1" style={{ marginTop: 8 }}>
            Multi-tenant theming with shared design tokens. Current tenant: <strong>{tenantId}</strong>
          </Typography>
        </section>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Typography</Typography>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Typography variant="h1">Heading 1</Typography>
            <Typography variant="h2">Heading 2</Typography>
            <Typography variant="h3">Heading 3</Typography>
            <Typography variant="h4">Heading 4</Typography>
            <Typography variant="body1">Body 1 - Regular paragraph text</Typography>
            <Typography variant="caption">Caption - Small helper text</Typography>
          </div>
        </section>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Buttons</Typography>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
          </div>
        </section>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Badges</Typography>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12 }}>
            <Badge variant="default">Default</Badge>
            <Badge variant="primary">Primary</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="error">Error</Badge>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <Badge size="sm" variant="primary">Small</Badge>
            <Badge size="md" variant="primary">Medium</Badge>
            <Badge size="lg" variant="primary">Large</Badge>
          </div>
        </section>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Inputs</Typography>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 400 }}>
            <Input label="Name" placeholder="Enter your name" value={inputValue} onChange={(e) => setInputValue(e.target.value)} />
            <Input label="Email" placeholder="you@example.com" hint="We'll never share your email." />
            <Input label="Password" error="Password must be at least 8 characters" />
            <Input label="Disabled" placeholder="Cannot edit" disabled />
          </div>
        </section>

        <section style={{ marginBottom: 32 }}>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Tooltips</Typography>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', padding: '40px 0' }}>
            <Tooltip content="Tooltip on top" position="top"><Button variant="outline">Top</Button></Tooltip>
            <Tooltip content="Tooltip on bottom" position="bottom"><Button variant="outline">Bottom</Button></Tooltip>
            <Tooltip content="Tooltip on left" position="left"><Button variant="outline">Left</Button></Tooltip>
            <Tooltip content="Tooltip on right" position="right"><Button variant="outline">Right</Button></Tooltip>
          </div>
        </section>

        <section>
          <Typography variant="h3" style={{ marginBottom: 16 }}>Color Tokens</Typography>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 12 }}>
            {(['primary', 'secondary', 'error', 'success', 'warning', 'background', 'surface'] as const).map((name) => (
              <div key={name} style={{ textAlign: 'center' }}>
                <div style={{ width: '100%', height: 60, borderRadius: 8, backgroundColor: `var(--color-${name})`, border: '1px solid #e0e0e0' }} />
                <Typography variant="caption">{name}</Typography>
              </div>
            ))}
          </div>
        </section>
      </div>
    </ThemeProvider>
  );
}

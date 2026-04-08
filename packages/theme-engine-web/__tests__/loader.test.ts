import { describe, it, expect, beforeEach } from 'vitest';
import {
  registerTheme,
  loadTheme,
  getRegisteredTenants,
  clearTokenRegistry,
} from '../src/loader';
import type { DesignTokens } from '../src/types';

const mockTokens: DesignTokens = {
  color: {
    primary: '#000',
    secondary: '#111',
    background: '#FFF',
    surface: '#F5F5F5',
    error: '#F00',
    success: '#0F0',
    warning: '#FF0',
    text: {
      primary: '#000',
      secondary: '#666',
      disabled: '#999',
      inverse: '#FFF',
    },
  },
  font: {
    family: { primary: 'Inter', mono: 'monospace' },
    size: { xs: '12px', sm: '14px', md: '16px', lg: '18px', xl: '20px', xxl: '24px', xxxl: '32px' },
    weight: { regular: '400', medium: '500', semibold: '600', bold: '700' },
    lineHeight: { tight: '1.2', normal: '1.5', relaxed: '1.75' },
  },
  spacing: { xxs: '2px', xs: '4px', sm: '8px', md: '16px', lg: '24px', xl: '32px', xxl: '48px', xxxl: '64px' },
  radius: { none: '0px', sm: '4px', md: '8px', lg: '12px', xl: '16px', full: '9999px' },
  shadow: { none: 'none', sm: '0 1px 2px rgba(0,0,0,0.1)', md: '0 2px 4px rgba(0,0,0,0.1)', lg: '0 4px 8px rgba(0,0,0,0.1)', xl: '0 8px 16px rgba(0,0,0,0.1)' },
  transition: { fast: '150ms', normal: '250ms', slow: '400ms' },
};

describe('Theme Registry', () => {
  beforeEach(() => {
    clearTokenRegistry();
  });

  it('registers and loads a theme', () => {
    registerTheme('base', mockTokens);
    const loaded = loadTheme('base');
    expect(loaded).toBe(mockTokens);
  });

  it('falls back to base when tenant not found', () => {
    registerTheme('base', mockTokens);
    const loaded = loadTheme('unknown-tenant');
    expect(loaded).toBe(mockTokens);
  });

  it('throws when no themes are registered', () => {
    expect(() => loadTheme('anything')).toThrow(
      'Theme "anything" not found',
    );
  });

  it('tracks registered tenant IDs', () => {
    registerTheme('base', mockTokens);
    registerTheme('tenant-a', { ...mockTokens, color: { ...mockTokens.color, primary: '#F00' } });
    const tenants = getRegisteredTenants();
    expect(tenants).toContain('base');
    expect(tenants).toContain('tenant-a');
    expect(tenants).toHaveLength(2);
  });

  it('clears the registry', () => {
    registerTheme('base', mockTokens);
    clearTokenRegistry();
    expect(getRegisteredTenants()).toHaveLength(0);
  });

  it('overwrites existing registration', () => {
    registerTheme('base', mockTokens);
    const newTokens = { ...mockTokens, color: { ...mockTokens.color, primary: '#FF0000' } };
    registerTheme('base', newTokens);
    expect(loadTheme('base').color.primary).toBe('#FF0000');
  });
});

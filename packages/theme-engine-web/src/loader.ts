import type { DesignTokens } from './types.js';

const tokenRegistry = new Map<string, DesignTokens>();

/**
 * Register pre-imported token data for a tenant.
 * Call this at app startup before any loadTheme() calls.
 */
export function registerTheme(tenantId: string, tokens: DesignTokens): void {
  tokenRegistry.set(tenantId, tokens);
}

/**
 * Load tokens for a tenant from the registry.
 * Falls back to 'base' if the requested tenant is not registered.
 */
export function loadTheme(tenantId: string): DesignTokens {
  const tokens = tokenRegistry.get(tenantId);
  if (tokens) return tokens;

  const base = tokenRegistry.get('base');
  if (base) return base;

  throw new Error(
    `Theme "${tenantId}" not found. Register themes with registerTheme() before calling loadTheme().`
  );
}

/**
 * Get all registered tenant IDs.
 */
export function getRegisteredTenants(): string[] {
  return Array.from(tokenRegistry.keys());
}

/**
 * Clear the token registry.
 */
export function clearTokenRegistry(): void {
  tokenRegistry.clear();
}

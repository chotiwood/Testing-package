import type { DesignTokens } from './types.js';
/**
 * Register pre-imported token data for a tenant.
 * Call this at app startup before any loadTheme() calls.
 */
export declare function registerTheme(tenantId: string, tokens: DesignTokens): void;
/**
 * Load tokens for a tenant from the registry.
 * Falls back to 'base' if the requested tenant is not registered.
 */
export declare function loadTheme(tenantId: string): DesignTokens;
/**
 * Get all registered tenant IDs.
 */
export declare function getRegisteredTenants(): string[];
/**
 * Clear the token registry.
 */
export declare function clearTokenRegistry(): void;
//# sourceMappingURL=loader.d.ts.map
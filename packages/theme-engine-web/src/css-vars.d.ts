/**
 * Flatten a nested token object into CSS custom property entries.
 * { color: { primary: "#000" } } -> { "--color-primary": "#000" }
 */
export declare function tokensToCssVars(tokens: Record<string, unknown>, prefix?: string): Record<string, string>;
/**
 * Apply design tokens as CSS custom properties on a DOM element.
 */
export declare function applyTheme(element: HTMLElement, tokens: Record<string, unknown>): void;
/**
 * Remove all design-token CSS custom properties from an element.
 */
export declare function clearTheme(element: HTMLElement, tokens: Record<string, unknown>): void;
//# sourceMappingURL=css-vars.d.ts.map
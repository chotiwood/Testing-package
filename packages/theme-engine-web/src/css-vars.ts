/**
 * Flatten a nested token object into CSS custom property entries.
 * { color: { primary: "#000" } } -> { "--color-primary": "#000" }
 */
export function tokensToCssVars(
  tokens: Record<string, unknown>,
  prefix = ''
): Record<string, string> {
  const vars: Record<string, string> = {};

  for (const [key, value] of Object.entries(tokens)) {
    const varName = prefix ? `${prefix}-${key}` : `--${key}`;

    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(
        vars,
        tokensToCssVars(value as Record<string, unknown>, varName)
      );
    } else {
      vars[varName] = String(value);
    }
  }

  return vars;
}

/**
 * Apply design tokens as CSS custom properties on a DOM element.
 */
export function applyTheme(
  element: HTMLElement,
  tokens: Record<string, unknown>
): void {
  const vars = tokensToCssVars(tokens);
  for (const [prop, value] of Object.entries(vars)) {
    element.style.setProperty(prop, value);
  }
}

/**
 * Remove all design-token CSS custom properties from an element.
 */
export function clearTheme(
  element: HTMLElement,
  tokens: Record<string, unknown>
): void {
  const vars = tokensToCssVars(tokens);
  for (const prop of Object.keys(vars)) {
    element.style.removeProperty(prop);
  }
}

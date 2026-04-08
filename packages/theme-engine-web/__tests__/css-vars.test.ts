import { describe, it, expect } from 'vitest';
import { tokensToCssVars } from '../src/css-vars';

describe('tokensToCssVars', () => {
  it('flattens a simple object to CSS vars', () => {
    const tokens = { color: { primary: '#000' } };
    const result = tokensToCssVars(tokens);
    expect(result).toEqual({ '--color-primary': '#000' });
  });

  it('flattens deeply nested objects', () => {
    const tokens = {
      color: {
        text: {
          primary: '#111',
          secondary: '#222',
        },
      },
    };
    const result = tokensToCssVars(tokens);
    expect(result).toEqual({
      '--color-text-primary': '#111',
      '--color-text-secondary': '#222',
    });
  });

  it('handles multiple top-level keys', () => {
    const tokens = {
      color: { primary: '#000' },
      spacing: { sm: '8px' },
    };
    const result = tokensToCssVars(tokens);
    expect(result['--color-primary']).toBe('#000');
    expect(result['--spacing-sm']).toBe('8px');
  });

  it('converts non-string values to strings', () => {
    const tokens = { size: { base: 16 } };
    const result = tokensToCssVars(tokens as any);
    expect(result['--size-base']).toBe('16');
  });

  it('returns empty object for empty input', () => {
    expect(tokensToCssVars({})).toEqual({});
  });

  it('produces stable CSS variable names', () => {
    const tokens = {
      font: {
        size: { xs: '12px', sm: '14px', md: '16px' },
        weight: { regular: '400', bold: '700' },
        lineHeight: { tight: '1.2', normal: '1.5' },
      },
    };
    const result = tokensToCssVars(tokens);
    expect(result['--font-size-xs']).toBe('12px');
    expect(result['--font-size-sm']).toBe('14px');
    expect(result['--font-size-md']).toBe('16px');
    expect(result['--font-weight-regular']).toBe('400');
    expect(result['--font-weight-bold']).toBe('700');
    expect(result['--font-lineHeight-tight']).toBe('1.2');
    expect(result['--font-lineHeight-normal']).toBe('1.5');
  });
});

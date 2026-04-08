import { describe, it, expect } from 'vitest';
import { deepMerge } from '../src/merge';

describe('deepMerge', () => {
  it('overrides nested values', () => {
    const base = { color: { primary: '#000' } };
    const override = { color: { primary: '#F00' } };
    expect(deepMerge(base, override)).toEqual({ color: { primary: '#F00' } });
  });

  it('preserves non-overridden values', () => {
    const base = { color: { primary: '#000', secondary: '#111' } };
    const override = { color: { primary: '#F00' } };
    const result = deepMerge(base, override);
    expect(result.color.secondary).toBe('#111');
    expect(result.color.primary).toBe('#F00');
  });

  it('deeply merges multiple levels', () => {
    const base = { a: { b: { c: 1, d: 2 } } };
    const override = { a: { b: { c: 10 } } };
    const result = deepMerge(base, override);
    expect(result).toEqual({ a: { b: { c: 10, d: 2 } } });
  });

  it('adds new keys from source', () => {
    const base = { color: { primary: '#000' } };
    const override = { color: { primary: '#F00', accent: '#0F0' } };
    const result = deepMerge(base, override);
    expect((result.color as any).accent).toBe('#0F0');
  });

  it('overwrites primitives without merging', () => {
    const base = { spacing: { sm: '8px' } };
    const override = { spacing: { sm: '12px' } };
    expect(deepMerge(base, override)).toEqual({ spacing: { sm: '12px' } });
  });

  it('does not mutate the original objects', () => {
    const base = { color: { primary: '#000' } };
    const override = { color: { primary: '#F00' } };
    deepMerge(base, override);
    expect(base.color.primary).toBe('#000');
    expect(override.color.primary).toBe('#F00');
  });

  it('handles empty override', () => {
    const base = { color: { primary: '#000' } };
    const result = deepMerge(base, {});
    expect(result).toEqual(base);
  });

  it('handles empty base', () => {
    const base = {};
    const override = { color: { primary: '#F00' } };
    const result = deepMerge(base, override);
    expect(result).toEqual({ color: { primary: '#F00' } });
  });
});

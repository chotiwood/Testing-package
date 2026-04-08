import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { applyTheme, type DesignTokens } from 'theme-engine-web';

interface ThemeContextValue {
  tokens: DesignTokens;
  tenantId: string;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  tokens: DesignTokens;
  tenantId: string;
  children: ReactNode;
}

export function ThemeProvider({ tokens, tenantId, children }: ThemeProviderProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      applyTheme(containerRef.current, tokens as unknown as Record<string, unknown>);
    }
  }, [tokens]);

  return (
    <ThemeContext.Provider value={{ tokens, tenantId }}>
      <div ref={containerRef} style={{ minHeight: '100%' }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }
  return ctx;
}

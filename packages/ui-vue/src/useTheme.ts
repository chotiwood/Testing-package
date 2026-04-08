import { inject, type Ref } from 'vue';
import type { DesignTokens } from 'theme-engine-web';

export function useTheme() {
  const tokens = inject<Ref<DesignTokens>>('asd-tokens');
  const tenantId = inject<Ref<string>>('asd-tenant-id');

  if (!tokens || !tenantId) {
    throw new Error('useTheme must be used within a <ThemeProvider>');
  }

  return {
    tokens,
    tenantId,
  };
}

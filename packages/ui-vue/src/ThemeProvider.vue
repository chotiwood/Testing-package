<script setup lang="ts">
import { provide, ref, watch, onMounted, useTemplateRef } from 'vue';
import { applyTheme, type DesignTokens } from 'theme-engine-web';

export interface ThemeProviderProps {
  tokens: DesignTokens;
  tenantId: string;
}

const props = defineProps<ThemeProviderProps>();

const containerRef = useTemplateRef<HTMLDivElement>('container');

provide('asd-tokens', ref(props.tokens));
provide('asd-tenant-id', ref(props.tenantId));

function applyTokens() {
  if (containerRef.value) {
    applyTheme(
      containerRef.value,
      props.tokens as unknown as Record<string, unknown>
    );
  }
}

onMounted(applyTokens);
watch(() => props.tokens, applyTokens, { deep: true });
</script>

<template>
  <div ref="container" style="min-height: 100%">
    <slot />
  </div>
</template>

<script setup lang="ts">
export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

withDefaults(defineProps<BadgeProps>(), {
  variant: 'default',
  size: 'md',
});
</script>

<template>
  <span :class="['asd-badge', `asd-badge--${variant}`, `asd-badge--${size}`]">
    <slot />
  </span>
</template>

<style scoped>
.asd-badge {
  font-family: var(--font-family-primary);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-lineHeight-tight);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  gap: var(--spacing-xxs);
}

.asd-badge--default {
  background-color: var(--color-surface);
  color: var(--color-text-primary);
}

.asd-badge--primary {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.asd-badge--success {
  background-color: var(--color-success);
  color: var(--color-text-inverse);
}

.asd-badge--warning {
  background-color: var(--color-warning);
  color: var(--color-text-primary);
}

.asd-badge--error {
  background-color: var(--color-error);
  color: var(--color-text-inverse);
}

.asd-badge--sm {
  padding: var(--spacing-xxs) var(--spacing-xs);
  font-size: var(--font-size-xs);
  border-radius: var(--radius-full);
}

.asd-badge--md {
  padding: var(--spacing-xxs) var(--spacing-sm);
  font-size: var(--font-size-sm);
  border-radius: var(--radius-full);
}

.asd-badge--lg {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--font-size-md);
  border-radius: var(--radius-full);
}
</style>

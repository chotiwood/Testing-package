<script setup lang="ts">
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

withDefaults(defineProps<ButtonProps>(), {
  variant: 'primary',
  size: 'md',
});
</script>

<template>
  <button :class="['asd-btn', `asd-btn--${variant}`, `asd-btn--${size}`]">
    <slot />
  </button>
</template>

<style scoped>
.asd-btn {
  font-family: var(--font-family-primary);
  font-weight: var(--font-weight-medium);
  cursor: pointer;
  transition: all var(--transition-fast);
  line-height: var(--font-lineHeight-normal);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-xs);
}

.asd-btn--primary {
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
  border: none;
}

.asd-btn--secondary {
  background-color: var(--color-secondary);
  color: var(--color-text-inverse);
  border: none;
}

.asd-btn--outline {
  background-color: transparent;
  color: var(--color-primary);
  border: 2px solid var(--color-primary);
}

.asd-btn--ghost {
  background-color: transparent;
  color: var(--color-primary);
  border: none;
}

.asd-btn--sm {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--font-size-sm);
  border-radius: var(--radius-sm);
}

.asd-btn--md {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-md);
  border-radius: var(--radius-md);
}

.asd-btn--lg {
  padding: var(--spacing-md) var(--spacing-lg);
  font-size: var(--font-size-lg);
  border-radius: var(--radius-md);
}

.asd-btn:hover {
  opacity: 0.9;
  filter: brightness(1.05);
}

.asd-btn:active {
  transform: scale(0.98);
}
</style>

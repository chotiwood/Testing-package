<script setup lang="ts">
import { ref } from 'vue';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps {
  label?: string;
  error?: string;
  hint?: string;
  inputSize?: InputSize;
  modelValue?: string;
  placeholder?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<InputProps>(), {
  inputSize: 'md',
  disabled: false,
});

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const focused = ref(false);

function onInput(e: Event) {
  emit('update:modelValue', (e.target as HTMLInputElement).value);
}
</script>

<template>
  <div class="asd-input-wrapper">
    <label
      v-if="label"
      :class="['asd-input-label', { 'asd-input-label--error': !!error }]"
    >
      {{ label }}
    </label>
    <input
      :class="[
        'asd-input',
        `asd-input--${inputSize}`,
        {
          'asd-input--error': !!error,
          'asd-input--focused': focused,
          'asd-input--disabled': disabled,
        },
      ]"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      @input="onInput"
      @focus="focused = true"
      @blur="focused = false"
    />
    <span
      v-if="error || hint"
      :class="['asd-input-helper', { 'asd-input-helper--error': !!error }]"
    >
      {{ error || hint }}
    </span>
  </div>
</template>

<style scoped>
.asd-input-wrapper {
  display: flex;
  flex-direction: column;
  width: 100%;
}

.asd-input-label {
  font-family: var(--font-family-primary);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-xxs);
}

.asd-input-label--error {
  color: var(--color-error);
}

.asd-input {
  font-family: var(--font-family-primary);
  line-height: var(--font-lineHeight-normal);
  color: var(--color-text-primary);
  background-color: var(--color-background);
  border: 1px solid var(--color-text-disabled);
  outline: none;
  width: 100%;
  transition: border-color var(--transition-fast);
}

.asd-input--focused {
  border-color: var(--color-primary);
}

.asd-input--error,
.asd-input--error.asd-input--focused {
  border-color: var(--color-error);
}

.asd-input--disabled {
  color: var(--color-text-disabled);
  background-color: var(--color-surface);
  cursor: not-allowed;
}

.asd-input--sm {
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--font-size-sm);
  border-radius: var(--radius-sm);
}

.asd-input--md {
  padding: var(--spacing-sm) var(--spacing-md);
  font-size: var(--font-size-md);
  border-radius: var(--radius-md);
}

.asd-input--lg {
  padding: var(--spacing-md) var(--spacing-md);
  font-size: var(--font-size-lg);
  border-radius: var(--radius-md);
}

.asd-input-helper {
  font-family: var(--font-family-primary);
  font-size: var(--font-size-xs);
  margin-top: var(--spacing-xxs);
  color: var(--color-text-secondary);
}

.asd-input-helper--error {
  color: var(--color-error);
}
</style>

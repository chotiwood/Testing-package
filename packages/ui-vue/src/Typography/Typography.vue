<script setup lang="ts">
export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body1'
  | 'body2'
  | 'caption';

export interface TypographyProps {
  variant?: TypographyVariant;
  as?: string;
}

const props = withDefaults(defineProps<TypographyProps>(), {
  variant: 'body1',
});

const tagMap: Record<TypographyVariant, string> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body1: 'p',
  body2: 'p',
  caption: 'span',
};

const tag = props.as || tagMap[props.variant];
</script>

<template>
  <component
    :is="tag"
    :class="['asd-typo', `asd-typo--${variant}`]"
  >
    <slot />
  </component>
</template>

<style scoped>
.asd-typo {
  font-family: var(--font-family-primary);
  color: var(--color-text-primary);
  margin: 0;
}

.asd-typo--h1 {
  font-size: var(--font-size-xxxl);
  font-weight: var(--font-weight-bold);
  line-height: var(--font-lineHeight-tight);
}

.asd-typo--h2 {
  font-size: var(--font-size-xxl);
  font-weight: var(--font-weight-bold);
  line-height: var(--font-lineHeight-tight);
}

.asd-typo--h3 {
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-lineHeight-tight);
}

.asd-typo--h4 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  line-height: var(--font-lineHeight-normal);
}

.asd-typo--h5 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-lineHeight-normal);
}

.asd-typo--h6 {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-lineHeight-normal);
}

.asd-typo--body1 {
  font-size: var(--font-size-md);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-lineHeight-normal);
}

.asd-typo--body2 {
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-lineHeight-normal);
}

.asd-typo--caption {
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-regular);
  line-height: var(--font-lineHeight-relaxed);
  color: var(--color-text-secondary);
}
</style>

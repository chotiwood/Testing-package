<script setup lang="ts">
import { ref, nextTick, useTemplateRef } from 'vue';

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  position?: TooltipPosition;
}

const props = withDefaults(defineProps<TooltipProps>(), {
  position: 'top',
});

const visible = ref(false);
const coords = ref({ top: 0, left: 0 });
const triggerEl = useTemplateRef<HTMLElement>('trigger');
const tooltipEl = useTemplateRef<HTMLElement>('tooltip');

const ARROW_SIZE = 6;

async function show() {
  visible.value = true;
  await nextTick();
  updatePosition();
}

function hide() {
  visible.value = false;
}

function updatePosition() {
  if (!triggerEl.value || !tooltipEl.value) return;

  const trigger = triggerEl.value.getBoundingClientRect();
  const tooltip = tooltipEl.value.getBoundingClientRect();
  const gap = ARROW_SIZE + 4;

  let top = 0;
  let left = 0;

  switch (props.position) {
    case 'top':
      top = -(tooltip.height + gap);
      left = (trigger.width - tooltip.width) / 2;
      break;
    case 'bottom':
      top = trigger.height + gap;
      left = (trigger.width - tooltip.width) / 2;
      break;
    case 'left':
      top = (trigger.height - tooltip.height) / 2;
      left = -(tooltip.width + gap);
      break;
    case 'right':
      top = (trigger.height - tooltip.height) / 2;
      left = trigger.width + gap;
      break;
  }

  coords.value = { top, left };
}
</script>

<template>
  <div
    ref="trigger"
    class="asd-tooltip-trigger"
    @mouseenter="show"
    @mouseleave="hide"
    @focus="show"
    @blur="hide"
  >
    <slot />
    <div
      ref="tooltip"
      role="tooltip"
      :class="['asd-tooltip', `asd-tooltip--${position}`]"
      :style="{
        top: `${coords.top}px`,
        left: `${coords.left}px`,
        opacity: visible ? 1 : 0,
      }"
    >
      {{ content }}
      <div :class="['asd-tooltip-arrow', `asd-tooltip-arrow--${position}`]" />
    </div>
  </div>
</template>

<style scoped>
.asd-tooltip-trigger {
  position: relative;
  display: inline-flex;
}

.asd-tooltip {
  position: absolute;
  background-color: var(--color-text-primary);
  color: var(--color-text-inverse);
  font-family: var(--font-family-primary);
  font-size: var(--font-size-xs);
  font-weight: var(--font-weight-medium);
  line-height: var(--font-lineHeight-normal);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--radius-sm);
  white-space: nowrap;
  pointer-events: none;
  z-index: 9999;
  transition: opacity var(--transition-fast);
}

.asd-tooltip-arrow {
  position: absolute;
  width: 0;
  height: 0;
}

.asd-tooltip-arrow--top {
  bottom: -6px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid var(--color-text-primary);
}

.asd-tooltip-arrow--bottom {
  top: -6px;
  left: 50%;
  transform: translateX(-50%);
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-bottom: 6px solid var(--color-text-primary);
}

.asd-tooltip-arrow--left {
  right: -6px;
  top: 50%;
  transform: translateY(-50%);
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-left: 6px solid var(--color-text-primary);
}

.asd-tooltip-arrow--right {
  left: -6px;
  top: 50%;
  transform: translateY(-50%);
  border-top: 6px solid transparent;
  border-bottom: 6px solid transparent;
  border-right: 6px solid var(--color-text-primary);
}
</style>

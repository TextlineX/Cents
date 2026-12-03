<script setup lang="ts">
import { computed } from "vue";
import { motion } from "motion-v";
import { motionTokens } from "../motion/tokens";

const props = defineProps<{
  currency: string;
  deleteLabel: string;
  isSwiping: boolean;
  offset: number;
}>();

const emit = defineEmits<{
  delete: [];
}>();

const progress = computed(() => Math.min(1, Math.abs(props.offset) / 116));
const canDelete = computed(() => progress.value >= 0.98);
</script>

<template>
  <motion.div
    class="swipe-action"
    :class="{
      'is-open': progress >= 0.98,
      'is-swiping': isSwiping,
    }"
    :data-currency="currency"
    :style="{ '--swipe-progress': progress }"
    layout="position"
    :initial="{ opacity: 0, height: 0 }"
    :animate="{ opacity: 1, height: 'auto' }"
    :exit="{ opacity: 0, height: 0 }"
    :transition="motionTokens.transition.layout"
  >
    <div class="swipe-content">
      <slot />
    </div>
    <div class="swipe-actions" :aria-hidden="!canDelete">
      <button
        class="swipe-delete"
        type="button"
        :aria-label="deleteLabel"
        :disabled="!canDelete"
        :while-tap="{ scale: 0.96 }"
        @click="emit('delete')"
      >
        <motion.span
          :initial="{ opacity: 0, x: 10 }"
          :animate="{
            opacity: canDelete ? 1 : 0,
            x: canDelete ? 0 : 10,
          }"
          :transition="{
            type: 'spring',
            stiffness: 420,
            damping: 28,
            mass: 0.7,
          }"
        >
          {{ deleteLabel }}
        </motion.span>
      </button>
    </div>
  </motion.div>
</template>

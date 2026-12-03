<script setup lang="ts">
import { motion } from "motion-v";
import { AnimatePresence } from "motion-v";
import AppIcon from "./AppIcon.vue";
import CurrencyFlag from "./CurrencyFlag.vue";
import { motionTokens } from "../motion/tokens";
import type { CurrencyCode } from "../types";

defineProps<{
  amount: string;
  base: CurrencyCode;
  currency: CurrencyCode;
  isActive: boolean;
  isDragging: boolean;
  isFirst: boolean;
  rate: string;
  sourceLabel: string;
  clearLabel: string;
}>();

const emit = defineEmits<{
  activate: [];
  clear: [];
  input: [value: string];
  openPicker: [];
  pointerdown: [event: PointerEvent];
}>();
</script>

<template>
  <motion.article
    class="card"
    :class="{ selected: isActive, dragging: isDragging, first: isFirst }"
    :initial="{ opacity: 0 }"
    :animate="{ opacity: 1 }"
    :transition="motionTokens.transition.normal"
    :while-press="{ scale: 0.985, filter: 'brightness(1.06)' }"
    @pointerdown="emit('pointerdown', $event)"
  >
    <span v-if="isFirst" class="label">{{ sourceLabel }}</span>
    <div class="row">
      <button class="currency" type="button" @click.stop="emit('openPicker')">
        <CurrencyFlag :currency="currency" />
        {{ currency }}
        <AppIcon name="chevron" class="chevron" />
      </button>
      <div class="value">
        <div class="amountrow">
          <input
            :id="`amount-${currency}`"
            class="amount"
            :aria-label="currency"
            inputmode="decimal"
            :value="amount"
            :readonly="!isActive"
            @focus="emit('activate')"
            @click="emit('activate')"
            @input="emit('input', ($event.target as HTMLInputElement).value)"
          />
          <AnimatePresence :initial="false">
            <motion.button
              v-if="isActive"
              class="clear"
              type="button"
              :aria-label="clearLabel"
              :initial="{ opacity: 0, scale: 0.8 }"
              :animate="{ opacity: 1, scale: 1 }"
              :exit="{ opacity: 0, scale: 0.8 }"
              :transition="motionTokens.transition.fast"
              @pointerdown.prevent
              @click="emit('clear')"
            >
              ×
            </motion.button>
          </AnimatePresence>
        </div>
        <div v-if="!isFirst" class="rate">
          1 {{ base }} → {{ rate }} {{ currency }}
        </div>
      </div>
    </div>
  </motion.article>
</template>

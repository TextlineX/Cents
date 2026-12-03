<script setup lang="ts">
import { motion } from "motion-v";
import AppIcon from "./AppIcon.vue";
import CurrencyFlag from "./CurrencyFlag.vue";
import type { CurrencyCode } from "../types";

defineProps<{
  amount: string;
  base: CurrencyCode;
  currency: CurrencyCode;
  isActive: boolean;
  isDragging: boolean;
  isFirst: boolean;
  rate: string;
  showDelete: boolean;
  swipeOffset: number;
  sourceLabel: string;
  deleteLabel: string;
  clearLabel: string;
}>();

const emit = defineEmits<{
  activate: [];
  clear: [];
  delete: [];
  input: [value: string];
  openPicker: [];
  pointerdown: [event: PointerEvent];
}>();
</script>

<template>
  <div class="slot" :data-currency="currency">
    <button
      v-if="showDelete"
      class="delete"
      type="button"
      :aria-label="deleteLabel"
      @click="emit('delete')"
    >
      {{ deleteLabel }}
    </button>
    <motion.article
      class="card"
      :class="{ selected: isActive, dragging: isDragging, first: isFirst }"
      :style="{ transform: `translateX(${swipeOffset}px)` }"
      :initial="{ opacity: 0 }"
      :animate="{ opacity: 1 }"
      :transition="{ duration: 0.18 }"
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
            <button
              v-if="isActive"
              class="clear"
              type="button"
              :aria-label="clearLabel"
              @pointerdown.prevent
              @click="emit('clear')"
            >
              ×
            </button>
          </div>
          <div v-if="!isFirst" class="rate">
            1 {{ base }} → {{ rate }} {{ currency }}
          </div>
        </div>
      </div>
    </motion.article>
  </div>
</template>

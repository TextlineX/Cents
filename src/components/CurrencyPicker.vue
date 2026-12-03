<script setup lang="ts">
import { motion } from "motion-v";
import AppIcon from "./AppIcon.vue";
import CurrencyFlag from "./CurrencyFlag.vue";
import {
  DialogClose,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from "reka-ui";
import type { CurrencyCode } from "../types";

defineProps<{
  currencies: CurrencyCode[];
  matches: CurrencyCode[];
  available: CurrencyCode[];
  unavailableLabel: string;
  open: boolean;
  query: string;
  title: string;
  closeLabel: string;
  searchLabel: string;
  noMatches: string;
  currencyName: (currency: CurrencyCode) => string;
}>();

const emit = defineEmits<{
  close: [];
  select: [currency: CurrencyCode];
  "update:query": [value: string];
}>();
</script>

<template>
  <DialogRoot :open="open" @update:open="(value) => !value && emit('close')">
    <DialogPortal>
      <DialogOverlay class="shade" />
      <DialogContent class="sheet">
        <motion.div
          class="sheet-motion"
          :initial="{ opacity: 0, y: 28 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }"
        >
          <div class="handle" />
          <div class="sheet-title">
            <DialogTitle>{{ title }}</DialogTitle>
            <DialogClose as-child>
              <button
                class="round"
                type="button"
                :aria-label="closeLabel"
                @click="emit('close')"
              >
                <AppIcon name="close" />
              </button>
            </DialogClose>
          </div>
          <input
            class="search"
            :aria-label="searchLabel"
            type="search"
            :placeholder="searchLabel"
            :value="query"
            @input="
              emit('update:query', ($event.target as HTMLInputElement).value)
            "
          />
          <div class="options">
            <button
              v-for="currency in matches"
              :key="currency"
              class="option"
              type="button"
              :disabled="
                currencies.includes(currency) || !available.includes(currency)
              "
              @click="emit('select', currency)"
            >
              <CurrencyFlag :currency="currency" />
              <span>
                {{ currency }}
                <small>{{ currencyName(currency) }}</small>
              </span>
              <span v-if="currencies.includes(currency)" class="check">✓</span>
              <small v-else-if="!available.includes(currency)" class="check">{{
                unavailableLabel
              }}</small>
            </button>
            <p v-if="matches.length === 0">{{ noMatches }}</p>
          </div>
        </motion.div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

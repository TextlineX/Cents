<script setup lang="ts">
import { computed, ref } from "vue";
import { motion } from "motion-v";
import {
  DialogRoot,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
} from "reka-ui";
import AppIcon from "./AppIcon.vue";
import type { Language, Theme } from "../types";

const props = defineProps<{
  date: string;
  digits: number;
  vibration: boolean;
  language: Language;
  loading: boolean;
  error: boolean;
  theme: Theme;
  title: string;
  backLabel: string;
  languageLabel: string;
  themeLabel: string;
  digitsLabel: string;
  vibrationLabel: string;
  updatedLabel: string;
  refreshLabel: string;
  loadingLabel: string;
  failedLabel: string;
  lightLabel: string;
  darkLabel: string;
  systemLabel: string;
}>();

const emit = defineEmits<{
  back: [];
  refresh: [];
  "update:digits": [value: number];
  "update:vibration": [value: boolean];
  "update:language": [value: Language];
  "update:theme": [value: Theme];
}>();
const choice = ref<"language" | "theme" | "digits" | null>(null);
const choices = computed(() => {
  switch (choice.value) {
    case "language":
      return [
        { value: "en", label: "English" },
        { value: "zh", label: "简体中文" },
      ];
    case "theme":
      return [
        { value: "dark", label: props.darkLabel },
        { value: "light", label: props.lightLabel },
        { value: "system", label: props.systemLabel },
      ];
    case "digits":
      return Array.from({ length: 9 }, (_, i) => ({
        value: String(i),
        label: String(i),
      }));
    default:
      return [];
  }
});
const choiceTitle = computed(() =>
  choice.value === "language"
    ? props.languageLabel
    : choice.value === "theme"
      ? props.themeLabel
      : props.digitsLabel,
);
const current = computed(() =>
  choice.value === "language"
    ? props.language
    : choice.value === "theme"
      ? props.theme
      : String(props.digits),
);
const themeLabelValue = computed(() =>
  props.theme === "dark"
    ? props.darkLabel
    : props.theme === "light"
      ? props.lightLabel
      : props.systemLabel,
);
function choose(value: string) {
  if (choice.value === "language") emit("update:language", value as Language);
  else if (choice.value === "theme") emit("update:theme", value as Theme);
  else if (choice.value === "digits") emit("update:digits", Number(value));
  choice.value = null;
}
</script>

<template>
  <header class="settings-head">
    <button
      class="round back"
      type="button"
      :aria-label="backLabel"
      @click="emit('back')"
    >
      <AppIcon name="back" />
    </button>
    <h1>{{ title }}</h1>
  </header>
  <section class="group">
    <button class="setting-row" type="button" @click="choice = 'language'">
      <span>{{ languageLabel }}</span
      ><span class="setting-value"
        >{{ language === "zh" ? "简体中文" : "English"
        }}<AppIcon name="chevron"
      /></span>
    </button>
    <button class="setting-row" type="button" @click="choice = 'theme'">
      <span>{{ themeLabel }}</span
      ><span class="setting-value"
        >{{ themeLabelValue }}<AppIcon name="chevron"
      /></span>
    </button>
    <button class="setting-row" type="button" @click="choice = 'digits'">
      <span>{{ digitsLabel }}</span
      ><span class="setting-value">{{ digits }}<AppIcon name="chevron" /></span>
    </button>
    <button
      class="setting-row"
      type="button"
      role="switch"
      :aria-checked="vibration"
      @click="emit('update:vibration', !vibration)"
    >
      <span>{{ vibrationLabel }}</span>
      <span class="setting-toggle" :class="{ enabled: vibration }">
        <span class="setting-toggle-thumb" />
      </span>
    </button>
  </section>
  <section class="group">
    <div class="setting-row">
      {{ updatedLabel }}
      <small>{{ date }}</small>
    </div>
    <button
      class="setting-row"
      type="button"
      :disabled="loading"
      @click="emit('refresh')"
    >
      {{ loading ? loadingLabel : refreshLabel }}
      <motion.span
        class="refresh-icon"
        :animate="{ rotate: loading ? 360 : 0 }"
        :transition="
          loading
            ? { duration: 0.9, ease: 'linear', repeat: Infinity }
            : { duration: 0.12 }
        "
        aria-hidden="true"
      >
        ↻
      </motion.span>
    </button>
    <small v-if="error" class="message">{{ failedLabel }}</small>
  </section>
  <DialogRoot
    :open="choice !== null"
    @update:open="
      (v) => {
        if (!v) choice = null;
      }
    "
  >
    <DialogPortal>
      <DialogOverlay class="shade" />
      <DialogContent class="sheet choice-sheet" :aria-describedby="undefined">
        <motion.div
          class="sheet-motion"
          :initial="{ opacity: 0, y: 28 }"
          :animate="{ opacity: 1, y: 0 }"
          :transition="{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }"
        >
          <div class="sheet-title">
            <DialogTitle>{{ choiceTitle }}</DialogTitle
            ><button
              class="round"
              type="button"
              :aria-label="backLabel"
              @click="choice = null"
            >
              <AppIcon name="close" />
            </button>
          </div>
          <div class="options">
            <button
              v-for="item in choices"
              :key="item.value"
              class="option choice-option"
              :class="{ chosen: current === item.value }"
              :aria-pressed="current === item.value"
              @click="choose(item.value)"
            >
              <span>{{ item.label }}</span
              ><span v-if="current === item.value" class="check">✓</span>
            </button>
          </div>
        </motion.div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

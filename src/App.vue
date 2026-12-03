<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { AnimatePresence, LayoutGroup, motion } from "motion-v";
import { useI18n } from "vue-i18n";
import AppIcon from "./components/AppIcon.vue";
import CurrencyCard from "./components/CurrencyCard.vue";
import CurrencyPicker from "./components/CurrencyPicker.vue";
import SettingsView from "./components/SettingsView.vue";
import SwipeAction from "./components/SwipeAction.vue";
import { FALLBACK_CATALOG } from "./constants/currencies";
import { usePreferences } from "./composables/usePreferences";
import { useCardGestures } from "./composables/useCardGestures";
import { useRates } from "./composables/useRates";
import { convertAmount, formatAmount, sanitizeAmount } from "./utils/number";
import { triggerHaptic } from "./services/haptics";
import type { CurrencyCode, Language, Theme } from "./types";

const preferences = usePreferences();
const ready = ref(false);
const { locale: i18nLocale, t } = useI18n();
const { error, loading, refresh } = useRates(
  preferences.rates,
  preferences.updatedAt,
  ready,
);
const {
  amount,
  currencies,
  digits,
  language: preferenceLanguage,
  theme,
  vibration,
} = preferences;

const active = ref<CurrencyCode | null>(null);
const page = ref<"main" | "settings">("main");
const pickerOpen = ref(false);
const pickerTarget = ref<CurrencyCode | null>(null);
const query = ref("");
const systemDark = ref(matchMedia("(prefers-color-scheme: dark)").matches);

const language = computed(() => preferences.language.value);
const base = computed(() => preferences.currencies.value[0]);
const available = computed(() => [
  "USD",
  ...Object.keys(preferences.rates.value),
]);
const locale = computed(() => (language.value === "zh" ? "zh-CN" : "en-US"));
const date = computed(() => {
  if (!preferences.updatedAt.value) {
    return "—";
  }

  return new Intl.DateTimeFormat(locale.value, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(preferences.updatedAt.value);
});

function text(key: string) {
  return t(key);
}

function currencyName(currency: CurrencyCode, requestedLocale = locale.value) {
  try {
    return (
      new Intl.DisplayNames([requestedLocale], {
        type: "currency",
      }).of(currency) || currency
    );
  } catch {
    return currency;
  }
}

const catalog = computed(() => {
  const currencies = new Set([
    ...FALLBACK_CATALOG,
    ...Object.keys(preferences.rates.value),
    ...preferences.currencies.value,
  ]);
  const term = query.value.trim().toLowerCase();

  return [...currencies]
    .filter((currency) => /^[A-Z]{3}$/.test(currency))
    .sort()
    .filter((currency) => {
      const searchValues = [
        currency,
        currencyName(currency),
        currencyName(currency, "en-US"),
        currencyName(currency, "zh-CN"),
      ];

      return searchValues.some((value) => value.toLowerCase().includes(term));
    });
});

function amountFor(currency: CurrencyCode) {
  if (currency === preferences.source.value) {
    return preferences.amount.value;
  }

  const sourceRate = preferences.rates.value[preferences.source.value];
  const targetRate = preferences.rates.value[currency];

  return formatAmount(
    convertAmount(
      preferences.amount.value,
      sourceRate,
      targetRate,
      preferences.digits.value,
    ),
  );
}

function rateFor(currency: CurrencyCode) {
  const baseRate = preferences.rates.value[base.value];
  const targetRate = preferences.rates.value[currency];

  return convertAmount("1", baseRate, targetRate, 4) || "—";
}

function activate(currency: CurrencyCode) {
  if (!ready.value || dragCurrency.value) {
    return;
  }

  if (preferences.source.value !== currency) {
    const converted = amountFor(currency);
    preferences.amount.value = converted.replaceAll(",", "");
    preferences.source.value = currency;
  }

  active.value = currency;
  swipeCurrency.value = null;
  void triggerHaptic(vibration.value, "light");
  nextTick(() => {
    const input = document.getElementById(`amount-${currency}`);
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "nearest" });
  });
}

const { swipeCurrency, dragCurrency, swipeDelta, startGesture, cancelGesture } =
  useCardGestures(currencies, ready, activate, (style) =>
    triggerHaptic(vibration.value, style),
  );

function handleInput(value: string) {
  preferences.amount.value = sanitizeAmount(value);
}

function clearAmount() {
  preferences.amount.value = "";
}

function openPicker(currency: CurrencyCode | null = null) {
  pickerTarget.value = currency;
  query.value = "";
  pickerOpen.value = true;
  active.value = null;
  swipeCurrency.value = null;

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
}

function selectCurrency(currency: CurrencyCode) {
  if (
    preferences.currencies.value.includes(currency) ||
    !available.value.includes(currency)
  ) {
    return;
  }

  const oldCurrency = pickerTarget.value;

  if (oldCurrency) {
    preferences.currencies.value = preferences.currencies.value.map((item) =>
      item === oldCurrency ? currency : item,
    );

    if (preferences.source.value === oldCurrency) {
      preferences.source.value = currency;
    }
  } else {
    preferences.currencies.value.push(currency);
  }

  pickerOpen.value = false;
  void triggerHaptic(vibration.value, "light");
}

function removeCurrency(currency: CurrencyCode) {
  if (preferences.currencies.value.length <= 2) {
    return;
  }

  const nextCurrency = preferences.currencies.value.find(
    (item) => item !== currency,
  );

  if (preferences.source.value === currency && nextCurrency) {
    preferences.source.value = nextCurrency;
  }

  preferences.currencies.value = preferences.currencies.value.filter(
    (item) => item !== currency,
  );
  swipeCurrency.value = null;
  active.value = null;
  void triggerHaptic(vibration.value, "medium");
}

function openSettings() {
  active.value = null;
  page.value = "settings";
  window.scrollTo(0, 0);
}

function goBack() {
  if (pickerOpen.value) {
    pickerOpen.value = false;
    return;
  }

  page.value = "main";
}

function applyTheme() {
  const theme =
    preferences.theme.value === "system"
      ? systemDark.value
        ? "dark"
        : "light"
      : preferences.theme.value;

  document.documentElement.dataset.theme = theme;
}

function updateLanguage(value: Language) {
  preferences.language.value = value;
  document.documentElement.lang = value === "zh" ? "zh-CN" : "en";
  void triggerHaptic(vibration.value, "light");
}

function updateTheme(value: Theme) {
  preferences.theme.value = value;
  applyTheme();
  void triggerHaptic(vibration.value, "light");
}

function handleSystemTheme(event: MediaQueryListEvent) {
  systemDark.value = event.matches;
}

watch([() => preferences.theme.value, systemDark], applyTheme, {
  immediate: true,
});

watch(
  () => preferences.language.value,
  (value) => {
    i18nLocale.value = value;
    document.documentElement.lang = value === "zh" ? "zh-CN" : "en";
  },
  { immediate: true },
);

onMounted(() => {
  const mediaQuery = matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", handleSystemTheme);
  void preferences.hydrate().finally(() => {
    ready.value = true;
  });
});

onUnmounted(() => {
  const mediaQuery = matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.removeEventListener("change", handleSystemTheme);
  cancelGesture();
});
</script>

<template>
  <main class="app-shell mx-auto w-full max-w-[540px]">
    <template v-if="page === 'main'">
      <header>
        <div class="pill">
          <AppIcon name="arrow" />
          {{ text("convert") }}
        </div>
        <button
          class="round settings"
          type="button"
          :aria-label="text('settings')"
          @click="openSettings"
        >
          <AppIcon name="settings" />
        </button>
      </header>
      <section class="cards">
        <LayoutGroup>
          <AnimatePresence mode="popLayout">
            <SwipeAction
              v-for="(currency, index) in currencies"
              :key="currency"
              :currency="currency"
              :delete-label="text('remove')"
              :is-swiping="swipeCurrency === currency"
              :offset="swipeCurrency === currency ? swipeDelta : 0"
              @delete="removeCurrency(currency)"
            >
              <CurrencyCard
                :amount="active === currency ? amount : amountFor(currency)"
                :base="base"
                :currency="currency"
                :is-active="active === currency"
                :is-dragging="dragCurrency === currency"
                :is-first="index === 0"
                :rate="rateFor(currency)"
                :source-label="text('source')"
                :clear-label="text('clear')"
                @activate="activate(currency)"
                @clear="clearAmount"
                @input="handleInput"
                @open-picker="openPicker(currency)"
                @pointerdown="startGesture($event, currency)"
              />
            </SwipeAction>
          </AnimatePresence>
        </LayoutGroup>
      </section>
      <button class="add" type="button" @click="openPicker()">
        ＋ {{ text("add") }}
      </button>
      <button
        class="updated"
        type="button"
        :disabled="loading"
        @click="refresh"
      >
        {{
          loading ? text("loading") : error ? text("failed") : text("updated")
        }}
        ·
        <AnimatePresence mode="wait" :initial="false">
          <motion.span
            :key="date"
            :initial="{ opacity: 0, y: 3 }"
            :animate="{ opacity: 1, y: 0 }"
            :exit="{ opacity: 0, y: -3 }"
            :transition="{ duration: 0.12 }"
          >
            {{ date }}
          </motion.span>
        </AnimatePresence>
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
    </template>
    <template v-else>
      <SettingsView
        :date="date"
        :digits="digits"
        :vibration="vibration"
        :language="preferenceLanguage"
        :loading="loading"
        :error="error"
        :theme="theme"
        :title="text('settings')"
        :back-label="text('back')"
        :language-label="text('language')"
        :theme-label="text('theme')"
        :digits-label="text('digits')"
        :vibration-label="text('vibration')"
        :updated-label="text('updated')"
        :refresh-label="text('refresh')"
        :loading-label="text('loading')"
        :failed-label="text('failed')"
        :light-label="text('light')"
        :dark-label="text('dark')"
        :system-label="text('system')"
        @back="goBack"
        @refresh="refresh"
        @update:digits="digits = $event"
        @update:vibration="vibration = $event"
        @update:language="updateLanguage"
        @update:theme="updateTheme"
      />
    </template>
    <CurrencyPicker
      v-model:query="query"
      :available="available"
      :currencies="currencies"
      :matches="catalog"
      :open="pickerOpen"
      :title="text('select')"
      :close-label="text('close')"
      :search-label="text('search')"
      :no-matches="text('noMatches')"
      :unavailable-label="text('unavailable')"
      :currency-name="currencyName"
      @close="pickerOpen = false"
      @select="selectCurrency"
    />
  </main>
</template>

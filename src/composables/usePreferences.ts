import { computed, ref, watch } from "vue";
import { DEFAULT_CURRENCIES, STORAGE_KEY } from "../constants/currencies";
import {
  readNativePreferences,
  writeNativePreferences,
} from "../storage/preferences";
import type {
  ConverterPreferences,
  CurrencyCode,
  Language,
  Theme,
} from "../types";

const defaults: ConverterPreferences = {
  currencies: [...DEFAULT_CURRENCIES],
  rates: {},
  source: "CNY",
  amount: "119.99",
  language: /^zh/i.test(navigator.language) ? "zh" : "en",
  theme: "dark",
  digits: 2,
  vibration: true,
  updatedAt: null,
};

function normalize(raw: Partial<ConverterPreferences>): ConverterPreferences {
  const codes = Array.isArray(raw.currencies)
    ? [
        ...new Set(
          raw.currencies.filter(
            (v) => typeof v === "string" && /^[A-Z]{3}$/.test(v),
          ),
        ),
      ]
    : [];
  const currencies = codes.length >= 2 ? codes : [...defaults.currencies];
  const rates = Object.fromEntries(
    Object.entries(raw.rates || {})
      .filter(
        ([k, v]) =>
          /^[A-Z]{3}$/.test(k) && Number.isFinite(Number(v)) && Number(v) > 0,
      )
      .map(([k, v]) => [k, String(v)]),
  );
  return {
    currencies,
    rates,
    source:
      typeof raw.source === "string" && /^[A-Z]{3}$/.test(raw.source)
        ? raw.source
        : currencies[0],
    amount:
      typeof raw.amount === "string" &&
      /^(?:\d*\.?\d*)$/.test(raw.amount) &&
      raw.amount.length <= 24
        ? raw.amount
        : defaults.amount,
    language:
      raw.language === "en" || raw.language === "zh"
        ? raw.language
        : defaults.language,
    theme:
      raw.theme === "light" || raw.theme === "dark" || raw.theme === "system"
        ? raw.theme
        : defaults.theme,
    digits:
      typeof raw.digits === "number" && Number.isInteger(raw.digits)
        ? Math.min(8, Math.max(0, raw.digits))
        : defaults.digits,
    vibration:
      typeof raw.vibration === "boolean" ? raw.vibration : defaults.vibration,
    updatedAt:
      typeof raw.updatedAt === "number" &&
      Number.isFinite(raw.updatedAt) &&
      raw.updatedAt > 0
        ? raw.updatedAt
        : null,
  };
}

function loadPreferences(): ConverterPreferences {
  try {
    return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"));
  } catch {
    return normalize({});
  }
}

export function usePreferences() {
  const saved = loadPreferences();
  const currencies = ref<CurrencyCode[]>(saved.currencies);
  const rates = ref<Record<CurrencyCode, string>>(saved.rates);
  const source = ref(saved.source);
  const amount = ref(saved.amount);
  const language = ref<Language>(saved.language);
  const theme = ref<Theme>(saved.theme);
  const digits = ref(saved.digits);
  const vibration = ref(saved.vibration);
  const updatedAt = ref<number | null>(saved.updatedAt);
  const base = computed(() => currencies.value[0]);
  let hydrated = false;

  function persist() {
    if (!hydrated) return;
    const preferences: ConverterPreferences = {
      currencies: [...currencies.value],
      rates: { ...rates.value },
      source: source.value,
      amount: amount.value,
      language: language.value,
      theme: theme.value,
      digits: digits.value,
      vibration: vibration.value,
      updatedAt: updatedAt.value,
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      /* native storage still attempted */
    }
    void writeNativePreferences(preferences);
  }

  async function hydrate() {
    try {
      const native = await readNativePreferences();
      if (!native) return;
      const state = normalize({ ...saved, ...native });
      currencies.value = state.currencies;
      source.value = state.source;
      amount.value = state.amount;
      language.value = state.language;
      theme.value = state.theme;
      digits.value = state.digits;
      vibration.value = state.vibration;
      if ((state.updatedAt ?? 0) >= (updatedAt.value ?? 0)) {
        rates.value = state.rates;
        updatedAt.value = state.updatedAt;
      }
    } finally {
      hydrated = true;
      persist();
    }
  }

  watch(
    [
      currencies,
      rates,
      source,
      amount,
      language,
      theme,
      digits,
      vibration,
      updatedAt,
    ],
    persist,
    { deep: true },
  );
  return {
    amount,
    base,
    currencies,
    digits,
    language,
    rates,
    source,
    theme,
    vibration,
    updatedAt,
    hydrate,
  };
}

import { createI18n } from "vue-i18n";
import { TRANSLATIONS } from "./constants/currencies";

export const i18n = createI18n({
  legacy: false,
  locale: "en",
  fallbackLocale: "en",
  messages: TRANSLATIONS,
});

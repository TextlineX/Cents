import { CURRENCY_REGIONS, NON_FLAG_CURRENCIES } from "../constants/currencies";
import type { CurrencyCode } from "../types";

const flagAssets = import.meta.glob<string>("../assets/flags/*.svg", {
  eager: true,
  import: "default",
  query: "?url",
});

function assetKey(region: string) {
  return `../assets/flags/${region.toLowerCase()}.svg`;
}

export function getCurrencyRegion(currency: CurrencyCode) {
  return CURRENCY_REGIONS[currency] ?? null;
}

export function getFlagUrl(currency: CurrencyCode) {
  const region = getCurrencyRegion(currency);

  if (!region) {
    return null;
  }

  return flagAssets[assetKey(region)] ?? null;
}

export function hasFlagAsset(currency: CurrencyCode) {
  return getFlagUrl(currency) !== null;
}

export function hasKnownCurrencyVisual(currency: CurrencyCode) {
  return hasFlagAsset(currency) || NON_FLAG_CURRENCIES.has(currency);
}

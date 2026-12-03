import { describe, expect, it } from "vitest";
import {
  CURRENCY_REGIONS,
  FALLBACK_CATALOG,
  NON_FLAG_CURRENCIES,
} from "../src/constants/currencies";
import {
  getFlagUrl,
  hasFlagAsset,
  hasKnownCurrencyVisual,
} from "../src/utils/currencyFlags";

describe("currency flag assets", () => {
  it("covers every currency in the fallback catalog", () => {
    for (const currency of FALLBACK_CATALOG) {
      expect(CURRENCY_REGIONS[currency]).toBeDefined();
      expect(hasFlagAsset(currency)).toBe(true);
      expect(getFlagUrl(currency)).toMatch(/^(\/.*\.svg|data:image\/svg\+xml)/);
    }
  });

  it("keeps the key region mappings available", () => {
    expect(CURRENCY_REGIONS.CNY).toBe("CN");
    expect(CURRENCY_REGIONS.USD).toBe("US");
    expect(CURRENCY_REGIONS.BHD).toBe("BH");
    expect(CURRENCY_REGIONS.TRY).toBe("TR");
    expect(CURRENCY_REGIONS.YER).toBe("YE");
    expect(CURRENCY_REGIONS.ZMW).toBe("ZM");
    expect(CURRENCY_REGIONS.ZWG).toBe("ZW");
  });

  it("classifies non-national currencies explicitly", () => {
    for (const currency of ["XOF", "XPF", "XPD", "XPT", "XRP", "XTZ"]) {
      expect(NON_FLAG_CURRENCIES.has(currency)).toBe(true);
      expect(hasKnownCurrencyVisual(currency)).toBe(true);
      expect(getFlagUrl(currency)).toBeNull();
    }
  });
});

import { API_URL, RATE_BASE } from "../../constants/currencies";
import type {
  CurrencyCode,
  ExchangeRateProvider,
  ExchangeRateSnapshot,
  RateResponse,
} from "../../types";

export const frankfurterProvider: ExchangeRateProvider = {
  async fetchRates(): Promise<ExchangeRateSnapshot> {
    const url = `${API_URL}?base=${RATE_BASE}`;
    const response = await fetch(url, {
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      throw new Error(`Frankfurter request failed: ${response.status}`);
    }

    const payload = (await response.json()) as RateResponse[];
    const rates = Object.fromEntries(
      payload
        .filter((item) => item.base === RATE_BASE && item.rate > 0)
        .map((item) => [item.quote, String(item.rate)]),
    );

    rates[RATE_BASE] = "1";

    if (!rates.CNY || !rates.JPY || !rates.HKD || !rates.TWD) {
      throw new Error("Frankfurter response is missing required currencies");
    }

    const dates = payload.map((item) => item.date).sort();
    const updatedAt = dates.length
      ? Date.parse(`${dates.at(-1)}T00:00:00Z`)
      : Date.now();

    return {
      base: RATE_BASE,
      rates: rates as Record<CurrencyCode, string>,
      updatedAt,
      fetchedAt: Date.now(),
      provider: "Frankfurter V2",
    };
  },
};

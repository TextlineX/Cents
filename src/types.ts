export type Language = "en" | "zh";

export type Theme = "dark" | "light" | "system";

export type CurrencyCode = string;

export interface RateResponse {
  date: string;
  base: string;
  quote: string;
  rate: number;
}

export interface ExchangeRateSnapshot {
  base: CurrencyCode;
  rates: Record<CurrencyCode, string>;
  updatedAt: number;
  fetchedAt: number;
  provider: string;
}

export interface ExchangeRateProvider {
  fetchRates(): Promise<ExchangeRateSnapshot>;
}

export interface ConverterPreferences {
  currencies: CurrencyCode[];
  rates: Record<CurrencyCode, string>;
  source: CurrencyCode;
  amount: string;
  language: Language;
  theme: Theme;
  digits: number;
  vibration: boolean;
  updatedAt: number | null;
}

import type { CurrencyCode } from "../types";

export const STORAGE_KEY = "converter-v1-approved";

export const API_URL = "https://api.frankfurter.dev/v2/rates";

export const RATE_BASE = "USD";

export const DEFAULT_CURRENCIES: CurrencyCode[] = [
  "CNY",
  "JPY",
  "USD",
  "HKD",
  "TWD",
];

export const CURRENCY_REGIONS: Record<CurrencyCode, string> = {
  AED: "AE",
  AUD: "AU",
  BRL: "BR",
  CAD: "CA",
  CHF: "CH",
  CNY: "CN",
  EUR: "EU",
  GBP: "GB",
  HKD: "HK",
  IDR: "ID",
  INR: "IN",
  JPY: "JP",
  KRW: "KR",
  MXN: "MX",
  MYR: "MY",
  NZD: "NZ",
  PHP: "PH",
  RUB: "RU",
  SAR: "SA",
  SGD: "SG",
  THB: "TH",
  TRY: "TR",
  TWD: "TW",
  USD: "US",
  VND: "VN",
  ZAR: "ZA",
};

export const FALLBACK_CATALOG: CurrencyCode[] = Object.keys(CURRENCY_REGIONS);

export const TRANSLATIONS = {
  en: {
    add: "Add currency",
    back: "Back",
    cancel: "Cancel",
    cached: "Cached rates",
    clear: "Clear amount",
    close: "Close",
    convert: "Convert",
    digits: "Decimal places",
    failed: "Refresh failed",
    language: "Language",
    light: "Light",
    loading: "Refreshing…",
    noMatches: "No matching currencies",
    refresh: "Refresh rates",
    remove: "Delete",
    search: "Search currencies",
    select: "Select currency",
    settings: "Settings",
    source: "You convert",
    system: "System",
    theme: "Appearance",
    updated: "Last updated",
    unavailable: "Rates unavailable",
    dark: "Dark",
    deleteDescription: "This currency will be removed from your list.",
    deleteTitle: "Delete",
  },
  zh: {
    add: "添加货币",
    back: "返回",
    cancel: "取消",
    cached: "缓存汇率",
    clear: "清空金额",
    close: "关闭",
    convert: "汇率换算",
    digits: "金额小数位",
    failed: "刷新失败",
    language: "语言",
    light: "浅色",
    loading: "正在刷新…",
    noMatches: "没有匹配的货币",
    refresh: "刷新汇率",
    remove: "删除",
    search: "搜索货币",
    select: "选择货币",
    settings: "设置",
    source: "参考货币",
    system: "跟随系统",
    theme: "外观",
    updated: "汇率更新时间",
    unavailable: "汇率不可用",
    dark: "深色",
    deleteDescription: "此货币将从列表中移除。",
    deleteTitle: "删除",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

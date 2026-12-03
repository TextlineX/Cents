import { describe, expect, it } from "vitest";
import {
  convertAmount,
  formatAmount,
  sanitizeAmount,
} from "../src/utils/number";

describe("convertAmount", () => {
  it("converts values using exact rational arithmetic", () => {
    expect(convertAmount("0.1", 1, 3, 2)).toBe("0.30");
    expect(convertAmount("119.99", 1, 24.1557, 4)).toBe("2898.4424");
  });

  it("rounds only at the requested display precision", () => {
    expect(convertAmount("1", 1, 2.675, 2)).toBe("2.68");
    expect(convertAmount("1", 1, 2.675, 0)).toBe("3");
  });

  it("returns null for missing or invalid rates", () => {
    expect(convertAmount("", 1, 2, 2)).toBeNull();
    expect(convertAmount("1", 0, 2, 2)).toBeNull();
    expect(convertAmount("1", 1, Number.NaN, 2)).toBeNull();
  });
});

describe("amount helpers", () => {
  it("formats grouped amounts", () => {
    expect(formatAmount("1234567.89")).toBe("1,234,567.89");
    expect(formatAmount(null)).toBe("—");
  });

  it("keeps one decimal separator and a bounded input", () => {
    expect(sanitizeAmount("1a2.3.4")).toBe("12.34");
    expect(sanitizeAmount("x".repeat(30))).toHaveLength(0);
  });
});

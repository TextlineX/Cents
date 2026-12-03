import Decimal from "decimal.js";

const ExactDecimal = Decimal.clone({ precision: 60 });

export function convertAmount(
  amount: string,
  sourceRate: string | undefined,
  targetRate: string | undefined,
  decimals: number,
): string | null {
  if (!amount || !sourceRate || !targetRate) {
    return null;
  }

  try {
    const source = new ExactDecimal(sourceRate);
    const target = new ExactDecimal(targetRate);
    const value = new ExactDecimal(amount);
    if (
      !source.isFinite() ||
      !target.isFinite() ||
      !value.isFinite() ||
      !source.gt(0) ||
      !target.gt(0)
    )
      return null;
    return value
      .dividedBy(source)
      .times(target)
      .toDecimalPlaces(decimals, Decimal.ROUND_HALF_UP)
      .toFixed(decimals);
  } catch {
    return null;
  }
}

export function formatAmount(value: string | null): string {
  if (value === null) {
    return "—";
  }

  return value.replace(/\B(?=(\d{3})+(?!\d))(?=\d*(?:\.|$))/g, ",");
}

export function sanitizeAmount(value: string): string {
  const sanitized = value.replace(/[^0-9.]/g, "");
  const decimalPosition = sanitized.indexOf(".");

  if (decimalPosition < 0) {
    return sanitized.slice(0, 24);
  }

  const integerPart = sanitized.slice(0, decimalPosition);
  const fractionPart = sanitized.slice(decimalPosition + 1).replaceAll(".", "");

  return `${integerPart || "0"}.${fractionPart}`.slice(0, 24);
}

/**
 * Converts a numeric value to a fixed 2-decimal-place money string.
 * NOTE: Uses floating-point rounding. For high-precision requirements,
 * consider replacing with integer (cents) arithmetic or decimal.js.
 */
export function toMoney(value: number): string {
  return (Math.round(value * 100) / 100).toFixed(2);
}

import { test, expect } from "vitest";
import { formatCurrency, formatMinorUnits } from "@/lib/currency";
const clean = (s) => s.replace(/[\s\u200e\u200f\u061c]/g, "");
test.each([
  [0, "₪0.00"],
  [5, "₪5.00"],
  [12.5, "₪12.50"],
  [1234567.89, "₪1,234,567.89"],
])("en-IL amount %s", (value, expected) =>
  expect(clean(formatCurrency(value))).toBe(expected),
);
test("ar-PS uses local digits and separators", () =>
  expect(clean(formatCurrency(1234.5, "ar"))).toBe("١٬٢٣٤٫٥٠₪"));
test.each([NaN, Infinity, -Infinity, null, undefined, "12", false])(
  "reject invalid input %#",
  (value) => expect(() => formatCurrency(value)).toThrow(TypeError),
);
test("integer agorot retain precision", () => {
  expect(formatMinorUnits(1250)).toBe(formatCurrency(12.5));
  expect(clean(formatMinorUnits(1))).toBe("₪0.01");
  expect(clean(formatMinorUnits(Number.MAX_SAFE_INTEGER))).toBe(
    "₪90,071,992,547,409.91",
  );
  expect(() => formatMinorUnits(1.5)).toThrow(TypeError);
});

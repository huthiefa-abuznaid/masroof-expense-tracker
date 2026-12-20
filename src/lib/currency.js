import { currency, locales } from "@/config/app-config";
const formats = Object.fromEntries(
  Object.entries(locales).map(([language, locale]) => [
    language,
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: currency.code,
      minimumFractionDigits: currency.precision,
      maximumFractionDigits: currency.precision,
    }),
  ]),
);
export function formatCurrency(amount, language = "en") {
  if (!Number.isFinite(amount))
    throw new TypeError("Expected a finite numeric amount");
  return formats[language].format(amount);
}
// Keep future records in integer agorot. Convert only at the presentation boundary.
export function formatMinorUnits(units, language = "en") {
  if (!Number.isSafeInteger(units))
    throw new TypeError("Expected safe integer minor units");
  const decimal = String(Math.abs(units)).padStart(currency.precision + 1, "0");
  return formats[language].format(
    (units < 0 ? "-" : "") +
      decimal.slice(0, -currency.precision) +
      "." +
      decimal.slice(-currency.precision),
  );
}

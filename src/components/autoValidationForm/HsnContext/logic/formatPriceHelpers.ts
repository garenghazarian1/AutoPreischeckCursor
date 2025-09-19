// components/autoValidationForm/HsnContext/logic/formatPriceHelpers.ts

export function formatPrice(value?: number) {
  return value ? `${value.toLocaleString("de-DE")} €` : "?";
}

export function formatRange(value?: number, percent = 0.05) {
  if (!value) return "?";
  const low = Math.round(value * (1 - percent));
  const high = Math.round(value * (1 + percent));
  return `${low.toLocaleString("de-DE")} € - ${high.toLocaleString("de-DE")} €`;
}

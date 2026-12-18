import type { Currency } from "./types";

const SYMBOLS: Record<Currency, string> = { DZD: "DA", EUR: "€", USD: "$" };

export const CURRENCIES: Currency[] = ["DZD", "EUR", "USD"];

const number = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatMoney(minor: number, currency: Currency): string {
  return `${number.format(minor / 100).replace(/\u202f|\u00a0/g, " ")} ${SYMBOLS[currency]}`;
}

/** Parses "1 250,50", "1250.5" or "1.250,50" into minor units; null when invalid. */
export function parseAmount(input: string): number | null {
  let text = input.trim().replace(/[\s\u00a0\u202f]/g, "");
  if (!text) return null;
  const lastComma = text.lastIndexOf(",");
  const lastDot = text.lastIndexOf(".");
  if (lastComma >= 0 && lastDot >= 0) {
    const decimal = lastComma > lastDot ? "," : ".";
    const thousands = decimal === "," ? "." : ",";
    text = text.split(thousands).join("").replace(decimal, ".");
  } else if (lastComma >= 0) {
    text = text.replace(",", ".");
  }
  if (!/^\d+(\.\d{0,2})?$/.test(text)) return null;
  const [whole = "0", fraction = ""] = text.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

export function toInput(minor: number): string {
  return minor % 100 === 0 ? String(minor / 100) : (minor / 100).toFixed(2).replace(".", ",");
}

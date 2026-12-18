import { describe, expect, it } from "vitest";
import { formatMoney, parseAmount, toInput } from "./money";

describe("parseAmount", () => {
  it.each([
    ["1250", 125000],
    ["1 250,50", 125050],
    ["1250.5", 125050],
    ["1.250,50", 125050],
    ["1,250.50", 125050],
    ["0,05", 5],
  ])("%s", (input, expected) => expect(parseAmount(input)).toBe(expected));

  it.each(["", "abc", "1,234", "12.345", "-5", "1e3"])("rejects %s", (input) => expect(parseAmount(input)).toBeNull());
});

describe("formatMoney", () => {
  it("formats dinars with French grouping", () => expect(formatMoney(3600000, "DZD")).toBe("36 000,00 DA"));
  it("formats euros", () => expect(formatMoney(1999, "EUR")).toBe("19,99 €"));
});

describe("toInput", () => {
  it("drops zero cents", () => expect(toInput(125000)).toBe("1250"));
  it("keeps cents with a comma", () => expect(toInput(125050)).toBe("1250,50"));
});

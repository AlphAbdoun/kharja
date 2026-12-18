import { describe, expect, it } from "vitest";
import { SplitError, allocate, owedShares } from "./split";
import type { Expense } from "./types";

const base: Expense = { id: "e", kind: "expense", title: "t", amount: 1000, payerId: "a", date: "2026-12-18", category: "other", mode: "equal", parts: {} };

describe("allocate", () => {
  it("gives leftover centimes to the first members in order", () => {
    expect(allocate(1000, [["a", 1], ["b", 1], ["c", 1]])).toEqual({ a: 334, b: 333, c: 333 });
  });

  it("always sums to the amount", () => {
    for (let amount = 0; amount < 500; amount += 7) {
      const result = allocate(amount, [["a", 3], ["b", 2], ["c", 7], ["d", 1]]);
      expect(Object.values(result).reduce((s, v) => s + v, 0)).toBe(amount);
    }
  });

  it("prefers the largest remainders", () => {
    expect(allocate(100, [["a", 1], ["b", 2]])).toEqual({ a: 33, b: 67 });
  });

  it("ignores zero weights", () => expect(allocate(90, [["a", 1], ["b", 0], ["c", 2]])).toEqual({ a: 30, c: 60 }));

  it("fails with no participant", () => expect(() => allocate(10, [["a", 0]])).toThrow(SplitError));
});

describe("owedShares", () => {
  const order = ["a", "b", "c"];

  it("splits equally among the ticked members", () => {
    expect(owedShares({ ...base, parts: { a: 1, c: 1 } }, order)).toEqual({ a: 500, c: 500 });
  });

  it("splits by shares", () => {
    expect(owedShares({ ...base, mode: "shares", parts: { a: 2, b: 1, c: 1 } }, order)).toEqual({ a: 500, b: 250, c: 250 });
  });

  it("checks exact amounts against the total", () => {
    expect(owedShares({ ...base, mode: "exact", parts: { a: 600, b: 400 } }, order)).toEqual({ a: 600, b: 400 });
    expect(() => owedShares({ ...base, mode: "exact", parts: { a: 600, b: 300 } }, order)).toThrow(SplitError);
  });
});

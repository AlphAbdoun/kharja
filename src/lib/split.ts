import type { Expense } from "./types";

export class SplitError extends Error {}

/**
 * Largest-remainder allocation: shares are floored, then the leftover minor
 * units go to the largest fractional parts, ties broken by input order.
 */
export function allocate(amount: number, weights: [string, number][]): Record<string, number> {
  const active = weights.filter(([, w]) => w > 0);
  const total = active.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0) throw new SplitError("Aucun participant");
  const raw = active.map(([id, w], index) => {
    const exact = (amount * w) / total;
    return { id, index, floor: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  let left = amount - raw.reduce((sum, r) => sum + r.floor, 0);
  const order = [...raw].sort((a, b) => b.rest - a.rest || a.index - b.index);
  const result: Record<string, number> = {};
  for (const r of raw) result[r.id] = r.floor;
  for (const r of order) {
    if (left <= 0) break;
    result[r.id] = (result[r.id] ?? 0) + 1;
    left -= 1;
  }
  return result;
}

export function owedShares(expense: Expense, memberOrder: string[]): Record<string, number> {
  const ids = memberOrder.filter((id) => id in expense.parts);
  if (expense.mode === "exact" || expense.kind === "transfer") {
    const sum = ids.reduce((s, id) => s + (expense.parts[id] ?? 0), 0);
    if (sum !== expense.amount) throw new SplitError("La répartition ne correspond pas au montant");
    return Object.fromEntries(ids.map((id) => [id, expense.parts[id] ?? 0]));
  }
  const weights: [string, number][] = ids.map((id) => [id, expense.mode === "equal" ? (expense.parts[id] ? 1 : 0) : (expense.parts[id] ?? 0)]);
  return allocate(expense.amount, weights);
}

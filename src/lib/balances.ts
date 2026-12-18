import { owedShares } from "./split";
import type { Group } from "./types";

export interface MemberStats {
  id: string;
  paid: number;
  owed: number;
  net: number;
}

export function memberStats(group: Group): MemberStats[] {
  const order = group.members.map((m) => m.id);
  const paid = new Map<string, number>(order.map((id) => [id, 0]));
  const owed = new Map<string, number>(order.map((id) => [id, 0]));
  for (const expense of group.expenses) {
    paid.set(expense.payerId, (paid.get(expense.payerId) ?? 0) + expense.amount);
    for (const [id, share] of Object.entries(owedShares(expense, order))) {
      owed.set(id, (owed.get(id) ?? 0) + share);
    }
  }
  return order.map((id) => {
    const p = paid.get(id) ?? 0;
    const o = owed.get(id) ?? 0;
    return { id, paid: p, owed: o, net: p - o };
  });
}

export function groupSpending(group: Group): number {
  return group.expenses.filter((e) => e.kind === "expense").reduce((sum, e) => sum + e.amount, 0);
}

/** What each member consumed, transfers excluded. */
export function consumption(group: Group): Map<string, number> {
  const order = group.members.map((m) => m.id);
  const result = new Map<string, number>(order.map((id) => [id, 0]));
  for (const expense of group.expenses) {
    if (expense.kind !== "expense") continue;
    for (const [id, share] of Object.entries(owedShares(expense, order))) {
      result.set(id, (result.get(id) ?? 0) + share);
    }
  }
  return result;
}

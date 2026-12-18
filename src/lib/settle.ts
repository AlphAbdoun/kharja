import type { Transfer } from "./types";

export const OPTIMAL_LIMIT = 16;

type Entry = { id: string; net: number };

/** Largest debtor pays largest creditor until everyone is even: at most n - 1 transfers. */
export function greedySettle(entries: Entry[]): Transfer[] {
  const creditors = entries.filter((e) => e.net > 0).map((e) => ({ ...e }));
  const debtors = entries.filter((e) => e.net < 0).map((e) => ({ ...e, net: -e.net }));
  const transfers: Transfer[] = [];
  while (creditors.length && debtors.length) {
    creditors.sort((a, b) => b.net - a.net);
    debtors.sort((a, b) => b.net - a.net);
    const c = creditors[0]!;
    const d = debtors[0]!;
    const amount = Math.min(c.net, d.net);
    transfers.push({ from: d.id, to: c.id, amount });
    c.net -= amount;
    d.net -= amount;
    if (c.net === 0) creditors.shift();
    if (d.net === 0) debtors.shift();
  }
  return transfers;
}

/**
 * Minimum number of transfers. A set of n non-zero balances that splits into k
 * disjoint zero-sum groups can be settled in n - k transfers, and no fewer, so
 * the problem is to maximise k. dp[mask] is the most zero-sum groups that the
 * members in mask can be cut into, over all removal orders (O(2^n * n)).
 */
export function optimalSettle(entries: Entry[]): Transfer[] {
  const active = entries.filter((e) => e.net !== 0);
  const n = active.length;
  if (n === 0) return [];
  if (n > OPTIMAL_LIMIT) return greedySettle(active);

  const size = 1 << n;
  const sum = new Float64Array(size);
  const dp = new Int8Array(size);
  for (let mask = 1; mask < size; mask++) {
    const low = mask & -mask;
    sum[mask] = sum[mask ^ low]! + active[31 - Math.clz32(low)]!.net;
    let best = 0;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) best = Math.max(best, dp[mask ^ (1 << i)]!);
    }
    dp[mask] = best + (sum[mask] === 0 ? 1 : 0);
  }

  const groups: Entry[][] = [];
  let current: Entry[] = [];
  let mask = size - 1;
  while (mask) {
    const bonus = sum[mask] === 0 ? 1 : 0;
    for (let i = 0; i < n; i++) {
      const bit = 1 << i;
      if (mask & bit && dp[mask ^ bit]! + bonus === dp[mask]) {
        current.push(active[i]!);
        mask ^= bit;
        if (sum[mask] === 0) {
          groups.push(current);
          current = [];
        }
        break;
      }
    }
  }
  return groups.flatMap((group) => greedySettle(group));
}

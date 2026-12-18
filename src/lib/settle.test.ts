import { describe, expect, it } from "vitest";
import { greedySettle, optimalSettle } from "./settle";
import type { Transfer } from "./types";

type Entry = { id: string; net: number };

function apply(entries: Entry[], transfers: Transfer[]): Map<string, number> {
  const net = new Map(entries.map((e) => [e.id, e.net]));
  for (const t of transfers) {
    expect(t.amount).toBeGreaterThan(0);
    net.set(t.from, (net.get(t.from) ?? 0) + t.amount);
    net.set(t.to, (net.get(t.to) ?? 0) - t.amount);
  }
  return net;
}

function settles(entries: Entry[], transfers: Transfer[]): boolean {
  return [...apply(entries, transfers).values()].every((v) => v === 0);
}

function random(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

function randomEntries(rand: () => number, n: number): Entry[] {
  const nets = Array.from({ length: n - 1 }, () => Math.round((rand() - 0.5) * 20) * 500);
  nets.push(-nets.reduce((s, v) => s + v, 0));
  return nets.map((net, i) => ({ id: `m${i}`, net }));
}

describe("settlement", () => {
  it("returns nothing when everyone is even", () => {
    expect(optimalSettle([{ id: "a", net: 0 }, { id: "b", net: 0 }])).toEqual([]);
  });

  it("finds independent pairs that greedy misses", () => {
    const entries = [
      { id: "a", net: 600 },
      { id: "b", net: 500 },
      { id: "c", net: -500 },
      { id: "d", net: -600 },
      { id: "e", net: 300 },
      { id: "f", net: -300 },
    ];
    const optimal = optimalSettle(entries);
    expect(settles(entries, optimal)).toBe(true);
    expect(optimal).toHaveLength(3);
  });

  it("beats greedy on a known case", () => {
    const entries = [
      { id: "a", net: 1000 },
      { id: "b", net: 700 },
      { id: "c", net: -600 },
      { id: "d", net: -400 },
      { id: "e", net: -700 },
    ];
    expect(greedySettle(entries).length).toBeGreaterThan(optimalSettle(entries).length);
    expect(optimalSettle(entries)).toHaveLength(3);
  });

  it("always settles and never does worse than greedy", () => {
    const rand = random(42);
    for (let round = 0; round < 300; round++) {
      const entries = randomEntries(rand, 2 + Math.floor(rand() * 9));
      const optimal = optimalSettle(entries);
      const greedy = greedySettle(entries);
      expect(settles(entries, optimal)).toBe(true);
      expect(settles(entries, greedy)).toBe(true);
      expect(optimal.length).toBeLessThanOrEqual(greedy.length);
      expect(optimal.length).toBeLessThanOrEqual(Math.max(0, entries.filter((e) => e.net !== 0).length - 1));
    }
  });

  it("falls back to greedy past the size limit", () => {
    const entries = randomEntries(random(7), 24);
    expect(settles(entries, optimalSettle(entries))).toBe(true);
  });
});

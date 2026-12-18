import { describe, expect, it } from "vitest";
import { consumption, groupSpending, memberStats } from "./balances";
import { demoGroup } from "./demo";
import { decodeGroup, encodeGroup, shareUrl } from "./share";
import { optimalSettle } from "./settle";
import { STORAGE_KEY, emptyData, loadData, saveData } from "./storage";
import { summaryText } from "./summary";
import { DataError, parseGroup } from "./validate";

describe("demo group", () => {
  const group = demoGroup();

  it("balances sum to zero", () => {
    expect(memberStats(group).reduce((s, m) => s + m.net, 0)).toBe(0);
  });

  it("counts spending without transfers", () => {
    expect(groupSpending(group)).toBe(3600000 + 820000 + 645050 + 1180000 + 750000 + 210000);
  });

  it("splits consumption so it adds up to the spending", () => {
    const total = [...consumption(group).values()].reduce((s, v) => s + v, 0);
    expect(total).toBe(groupSpending(group));
  });

  it("treats a transfer as paying back", () => {
    const withoutTransfer = { ...group, expenses: group.expenses.filter((e) => e.kind === "expense") };
    const before = memberStats(withoutTransfer).find((m) => m.id === "m5")!.net;
    const after = memberStats(group).find((m) => m.id === "m5")!.net;
    expect(after - before).toBe(500000);
  });

  it("writes a chat summary", () => {
    const transfers = optimalSettle(memberStats(group));
    const text = summaryText(group, transfers);
    expect(text).toContain("Week-end à Béjaïa");
    expect(text).toContain("Remboursements :");
    expect(text.split("→").length - 1).toBe(transfers.length);
  });
});

describe("share links", () => {
  it("round-trips a group through the link", async () => {
    const group = demoGroup();
    const url = await shareUrl(group, "https://example.org/kharja/#/g/x");
    expect(url.startsWith("https://example.org/kharja/#/import/k1.")).toBe(true);
    expect(await decodeGroup(url.split("#/import/")[1]!)).toEqual(group);
  });

  it("is shorter than the raw JSON", async () => {
    const group = demoGroup();
    expect((await encodeGroup(group)).length).toBeLessThan(JSON.stringify(group).length);
  });

  it("rejects a foreign payload", async () => {
    await expect(decodeGroup("x1.abc")).rejects.toThrow();
  });
});

describe("validation", () => {
  it("rejects an expense paid by a stranger", () => {
    const group = demoGroup();
    group.expenses[0]!.payerId = "nobody";
    expect(() => parseGroup(JSON.parse(JSON.stringify(group)))).toThrow(DataError);
  });

  it("rejects negative or fractional amounts", () => {
    const group = demoGroup();
    group.expenses[0]!.amount = 12.5;
    expect(() => parseGroup(JSON.parse(JSON.stringify(group)))).toThrow(DataError);
  });
});

describe("storage", () => {
  function memory() {
    const map = new Map<string, string>();
    return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => void map.set(k, v), map };
  }

  it("round-trips data", () => {
    const store = memory();
    const data = { version: 1 as const, groups: [demoGroup()] };
    saveData(store, data);
    expect(loadData(store)).toEqual(data);
  });

  it("keeps unreadable data aside instead of losing it", () => {
    const store = memory();
    store.setItem(STORAGE_KEY, "{broken");
    expect(loadData(store)).toEqual(emptyData());
    expect(store.map.get(`${STORAGE_KEY}:unreadable`)).toBe("{broken");
  });
});

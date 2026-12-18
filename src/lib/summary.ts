import { consumption, groupSpending } from "./balances";
import { formatMoney } from "./money";
import type { Group, Transfer } from "./types";

/** Plain text for a group chat: totals, who consumed what, who pays whom. */
export function summaryText(group: Group, transfers: Transfer[]): string {
  const name = (id: string) => group.members.find((m) => m.id === id)?.name ?? "?";
  const money = (minor: number) => formatMoney(minor, group.currency);
  const used = consumption(group);
  const lines = [`${group.name}`, `Total : ${money(groupSpending(group))}`, ""];
  for (const member of group.members) lines.push(`${member.name} : ${money(used.get(member.id) ?? 0)}`);
  lines.push("");
  if (transfers.length === 0) {
    lines.push("Tout le monde est quitte.");
  } else {
    lines.push("Remboursements :");
    for (const t of transfers) lines.push(`${name(t.from)} → ${name(t.to)} : ${money(t.amount)}`);
  }
  return lines.join("\n");
}

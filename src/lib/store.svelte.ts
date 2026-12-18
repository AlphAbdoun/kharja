import { demoGroup } from "./demo";
import { newId, today } from "./ids";
import { loadData } from "./storage";
import type { AppData, Currency, Expense, Group } from "./types";

function stamp(group: Group): void {
  group.updatedAt = new Date().toISOString();
}

export class Store {
  data = $state<AppData>({ version: 1, groups: [] });

  constructor(storage: Pick<Storage, "getItem" | "setItem">, demo: boolean) {
    this.data = loadData(storage);
    if (demo && this.data.groups.length === 0) this.data.groups.push(demoGroup());
  }

  group(id: string): Group | undefined {
    return this.data.groups.find((g) => g.id === id);
  }

  createGroup(name: string, currency: Currency, names: string[]): Group {
    const now = new Date().toISOString();
    const group: Group = {
      id: newId(),
      name,
      currency,
      members: names.map((n) => ({ id: newId(), name: n })),
      expenses: [],
      createdAt: now,
      updatedAt: now,
    };
    this.data.groups.unshift(group);
    return group;
  }

  updateGroup(id: string, change: (group: Group) => void): void {
    const group = this.group(id);
    if (!group) return;
    change(group);
    stamp(group);
  }

  deleteGroup(id: string): void {
    this.data.groups = this.data.groups.filter((g) => g.id !== id);
  }

  saveExpense(groupId: string, expense: Expense): void {
    this.updateGroup(groupId, (group) => {
      const index = group.expenses.findIndex((e) => e.id === expense.id);
      if (index >= 0) group.expenses[index] = expense;
      else group.expenses.push(expense);
      group.expenses.sort((a, b) => b.date.localeCompare(a.date));
    });
  }

  deleteExpense(groupId: string, expenseId: string): void {
    this.updateGroup(groupId, (group) => {
      group.expenses = group.expenses.filter((e) => e.id !== expenseId);
    });
  }

  recordTransfer(groupId: string, from: string, to: string, amount: number): void {
    this.saveExpense(groupId, {
      id: newId(),
      kind: "transfer",
      title: "Remboursement",
      amount,
      payerId: from,
      date: today(),
      category: "other",
      mode: "exact",
      parts: { [to]: amount },
    });
  }

  importGroup(group: Group): void {
    const index = this.data.groups.findIndex((g) => g.id === group.id);
    if (index >= 0) this.data.groups[index] = group;
    else this.data.groups.unshift(group);
  }
}

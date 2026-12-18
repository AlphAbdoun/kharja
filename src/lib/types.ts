export type Currency = "DZD" | "EUR" | "USD";

export type SplitMode = "equal" | "shares" | "exact";

export type Category = "food" | "transport" | "lodging" | "groceries" | "activities" | "other";

export interface Member {
  id: string;
  name: string;
}

/**
 * Amounts are integer minor units (centimes). For "equal" and "shares", `parts`
 * holds weights; for "exact" it holds each member's amount.
 */
export interface Expense {
  id: string;
  kind: "expense" | "transfer";
  title: string;
  amount: number;
  payerId: string;
  date: string;
  category: Category;
  mode: SplitMode;
  parts: Record<string, number>;
}

export interface Group {
  id: string;
  name: string;
  currency: Currency;
  members: Member[];
  expenses: Expense[];
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  version: 1;
  groups: Group[];
}

export interface Transfer {
  from: string;
  to: string;
  amount: number;
}

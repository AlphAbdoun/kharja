import { CURRENCIES } from "./money";
import type { AppData, Category, Expense, Group, Member, SplitMode } from "./types";

export class DataError extends Error {}

const MODES: SplitMode[] = ["equal", "shares", "exact"];
const CATEGORIES: Category[] = ["food", "transport", "lodging", "groceries", "activities", "other"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function str(value: unknown, field: string, max = 200): string {
  if (typeof value !== "string" || value.length > max) throw new DataError(`Champ invalide : ${field}`);
  return value;
}

function minor(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) throw new DataError(`Montant invalide : ${field}`);
  return value;
}

function member(value: unknown): Member {
  if (!isRecord(value)) throw new DataError("Membre invalide");
  return { id: str(value.id, "id", 40), name: str(value.name, "nom", 60) };
}

function expense(value: unknown, ids: Set<string>): Expense {
  if (!isRecord(value)) throw new DataError("Dépense invalide");
  const kind = value.kind === "transfer" ? "transfer" : "expense";
  const mode = MODES.includes(value.mode as SplitMode) ? (value.mode as SplitMode) : "equal";
  const category = CATEGORIES.includes(value.category as Category) ? (value.category as Category) : "other";
  const payerId = str(value.payerId, "payeur", 40);
  if (!ids.has(payerId)) throw new DataError("Payeur inconnu");
  if (!isRecord(value.parts)) throw new DataError("Répartition invalide");
  const parts: Record<string, number> = {};
  for (const [id, part] of Object.entries(value.parts)) {
    if (!ids.has(id)) throw new DataError("Participant inconnu");
    parts[id] = minor(part, "part");
  }
  return {
    id: str(value.id, "id", 40),
    kind,
    title: str(value.title, "titre", 120),
    amount: minor(value.amount, "montant"),
    payerId,
    date: str(value.date, "date", 10),
    category,
    mode,
    parts,
  };
}

/** Checks untrusted input (a shared link or a backup) before it reaches the store. */
export function parseGroup(value: unknown): Group {
  if (!isRecord(value) || !Array.isArray(value.members) || !Array.isArray(value.expenses)) throw new DataError("Groupe invalide");
  const members = value.members.map(member);
  if (members.length > 50) throw new DataError("Trop de membres");
  const ids = new Set(members.map((m) => m.id));
  const currency = CURRENCIES.includes(value.currency as Group["currency"]) ? (value.currency as Group["currency"]) : "DZD";
  return {
    id: str(value.id, "id", 40),
    name: str(value.name, "nom", 80),
    currency,
    members,
    expenses: value.expenses.map((e) => expense(e, ids)),
    createdAt: str(value.createdAt, "createdAt", 40),
    updatedAt: str(value.updatedAt, "updatedAt", 40),
  };
}

export function parseData(value: unknown): AppData {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.groups)) throw new DataError("Sauvegarde invalide");
  return { version: 1, groups: value.groups.map(parseGroup) };
}

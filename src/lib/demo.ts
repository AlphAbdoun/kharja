import type { Group } from "./types";

/** Invented sample data for the ?demo link and screenshots. */
export function demoGroup(): Group {
  const m = { amine: "m1", sara: "m2", yacine: "m3", lina: "m4", karim: "m5" };
  const all = (weight = 1) => Object.fromEntries(Object.values(m).map((id) => [id, weight]));
  return {
    id: "demo-bejaia",
    name: "Week-end à Béjaïa",
    currency: "DZD",
    members: [
      { id: m.amine, name: "Amine" },
      { id: m.sara, name: "Sara" },
      { id: m.yacine, name: "Yacine" },
      { id: m.lina, name: "Lina" },
      { id: m.karim, name: "Karim" },
    ],
    expenses: [
      { id: "e1", kind: "expense", title: "Location de l'appartement", amount: 3600000, payerId: m.sara, date: "2026-12-11", category: "lodging", mode: "equal", parts: all() },
      { id: "e2", kind: "expense", title: "Carburant aller-retour", amount: 820000, payerId: m.amine, date: "2026-12-11", category: "transport", mode: "shares", parts: { [m.amine]: 1, [m.sara]: 1, [m.yacine]: 1, [m.lina]: 1 } },
      { id: "e3", kind: "expense", title: "Courses du vendredi", amount: 645050, payerId: m.yacine, date: "2026-12-12", category: "groceries", mode: "equal", parts: all() },
      { id: "e4", kind: "expense", title: "Dîner au port", amount: 1180000, payerId: m.karim, date: "2026-12-12", category: "food", mode: "equal", parts: all() },
      { id: "e5", kind: "expense", title: "Bateau aux Aiguades", amount: 750000, payerId: m.lina, date: "2026-12-13", category: "activities", mode: "exact", parts: { [m.amine]: 150000, [m.sara]: 150000, [m.yacine]: 150000, [m.lina]: 150000, [m.karim]: 150000 } },
      { id: "e6", kind: "expense", title: "Cafés et glaces", amount: 210000, payerId: m.amine, date: "2026-12-13", category: "food", mode: "shares", parts: { [m.amine]: 2, [m.sara]: 1, [m.yacine]: 1, [m.lina]: 1, [m.karim]: 2 } },
      { id: "e7", kind: "transfer", title: "Remboursement", amount: 500000, payerId: m.karim, date: "2026-12-14", category: "other", mode: "exact", parts: { [m.sara]: 500000 } },
    ],
    createdAt: "2026-12-11T09:00:00.000Z",
    updatedAt: "2026-12-14T18:00:00.000Z",
  };
}

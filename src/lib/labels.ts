import type { Category, SplitMode } from "./types";

export const CATEGORY_LABELS: Record<Category, string> = {
  food: "Repas",
  transport: "Transport",
  lodging: "Logement",
  groceries: "Courses",
  activities: "Activités",
  other: "Autre",
};

export const MODE_LABELS: Record<SplitMode, string> = {
  equal: "Parts égales",
  shares: "Par parts",
  exact: "Montants exacts",
};

export type Route =
  | { name: "home" }
  | { name: "group"; id: string; tab: "expenses" | "balances" | "settle" }
  | { name: "expense"; id: string; expenseId: string | null }
  | { name: "settings"; id: string }
  | { name: "import"; payload: string };

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/");
  const [head, id = "", sub, extra] = parts;
  if (head === "import" && id) return { name: "import", payload: id };
  if (head === "g" && id) {
    if (sub === "new") return { name: "expense", id, expenseId: null };
    if (sub === "e" && extra) return { name: "expense", id, expenseId: extra };
    if (sub === "settings") return { name: "settings", id };
    const tab = sub === "balances" || sub === "settle" ? sub : "expenses";
    return { name: "group", id, tab };
  }
  return { name: "home" };
}

export function go(path: string): void {
  location.hash = path;
}

export class Router {
  route = $state<Route>(parseRoute(location.hash));

  constructor() {
    window.addEventListener("hashchange", () => {
      this.route = parseRoute(location.hash);
      window.scrollTo(0, 0);
    });
  }
}

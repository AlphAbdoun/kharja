import { describe, expect, it } from "vitest";
import { parseRoute } from "./router.svelte";

describe("parseRoute", () => {
  it.each([
    ["", { name: "home" }],
    ["#/", { name: "home" }],
    ["#/g/abc", { name: "group", id: "abc", tab: "expenses" }],
    ["#/g/abc/settle", { name: "group", id: "abc", tab: "settle" }],
    ["#/g/abc/new", { name: "expense", id: "abc", expenseId: null }],
    ["#/g/abc/e/x1", { name: "expense", id: "abc", expenseId: "x1" }],
    ["#/g/abc/settings", { name: "settings", id: "abc" }],
    ["#/import/k1.xyz", { name: "import", payload: "k1.xyz" }],
  ])("%s", (hash, route) => expect(parseRoute(hash)).toEqual(route));
});

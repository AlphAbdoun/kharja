# Kharja

**Qui doit combien à qui ?** An offline expense splitter for trips, outings and shared flats.

Everyone adds what they paid. Kharja works out the balances and the shortest list of transfers that settles the group. Groups live in the browser and can be shared as a link that carries the whole group, so there is no account and no server.

<p>
  <img src="docs/screenshots/expenses.png" width="240" alt="Expenses of a group" />
  <img src="docs/screenshots/balances.png" width="240" alt="Balances per person" />
  <img src="docs/screenshots/settle.png" width="240" alt="Transfers that settle the group" />
</p>

## Features

- Groups with members and a currency (DZD, EUR, USD).
- Expenses split equally, by shares (2 for a couple, 1 for a single) or by exact amounts, with a live preview of each share.
- Categories, dates, and reimbursements recorded as transfers, so a "Marquer payé" tap updates every balance.
- Balances with what each person paid and consumed.
- Settlement with the minimum number of transfers.
- Share a group as a link, or copy a plain-text summary for a chat.
- JSON export, works offline as an installable PWA.

## How the settlement works

All amounts are integers in minor units (centimes), so nothing drifts through floating point. A split hands out the leftover centimes one by one by largest remainder, so the shares always add up to the amount.

Once each person's balance is known, a group of `n` people with a nonzero balance can always be settled in `n - 1` transfers. It can do better when the people split into subgroups whose balances each sum to zero: every such subgroup saves one transfer. Kharja finds the largest number of zero-sum subgroups with a dynamic program over subsets (`dp[mask] = max(dp[mask without i]) + [sum(mask) = 0]`), which is exact up to 16 people with a nonzero balance, then settles each subgroup greedily. Larger groups fall back to the greedy method (largest debtor pays largest creditor).

The code is in [`src/lib/settle.ts`](src/lib/settle.ts) and is tested against randomised groups.

## Sharing

A share link is `#/import/k1.<payload>`, where the payload is the group as JSON, compressed with `deflate-raw` and base64url encoded. The fragment after `#` is never sent to a server. Imported data is validated before it is stored.

## Getting started

```bash
npm install
npm run dev
```

Open `http://localhost:5173/?demo` to start with a sample weekend group.

```bash
npm test         # unit tests
npm run check    # type check
npm run build    # production build in dist/
```

## Stack

Svelte 5, TypeScript, Vite, Vitest. Plain CSS, no runtime dependencies.

## License

MIT

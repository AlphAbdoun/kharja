<script lang="ts">
  import { getContext } from "svelte";
  import { consumption, groupSpending, memberStats } from "../lib/balances";
  import { formatDate } from "../lib/ids";
  import { CATEGORY_LABELS } from "../lib/labels";
  import { formatMoney } from "../lib/money";
  import { greedySettle, optimalSettle } from "../lib/settle";
  import type { Store } from "../lib/store.svelte";
  import type { Group } from "../lib/types";
  import ShareSheet from "./ShareSheet.svelte";

  let { group, tab }: { group: Group; tab: "expenses" | "balances" | "settle" } = $props();
  const store = getContext<Store>("store");

  const stats = $derived(memberStats(group));
  const transfers = $derived(optimalSettle(stats));
  const naive = $derived(greedySettle(stats).length);
  const used = $derived(consumption(group));
  const total = $derived(groupSpending(group));
  const maxAbs = $derived(Math.max(1, ...stats.map((s) => Math.abs(s.net))));
  const money = (minor: number) => formatMoney(minor, group.currency);
  const name = (id: string) => group.members.find((m) => m.id === id)?.name ?? "?";
  let sharing = $state(false);

  const tabs = [
    { id: "expenses", label: "Dépenses" },
    { id: "balances", label: "Soldes" },
    { id: "settle", label: "Remboursements" },
  ] as const;
</script>

<section class="group-head">
  <a class="back" href="#/">Groupes</a>
  <h1>{group.name}</h1>
  <div class="head-row">
    <div>
      <span class="muted">Total dépensé</span>
      <strong class="big">{money(total)}</strong>
    </div>
    <div class="head-actions">
      <button class="button" onclick={() => (sharing = true)}>Partager</button>
      <a class="button ghost" href={`#/g/${group.id}/settings`} aria-label="Réglages du groupe">Réglages</a>
    </div>
  </div>
  <nav class="tabs" aria-label="Sections">
    {#each tabs as t (t.id)}
      <a href={`#/g/${group.id}/${t.id}`} class:active={tab === t.id} aria-current={tab === t.id ? "page" : undefined}>{t.label}</a>
    {/each}
  </nav>
</section>

{#if tab === "expenses"}
  {#if group.expenses.length === 0}
    <section class="empty">
      <p>Aucune dépense pour l'instant.</p>
    </section>
  {:else}
    <ul class="list">
      {#each group.expenses as e (e.id)}
        <li>
          <a class="row" href={`#/g/${group.id}/e/${e.id}`}>
            <span class="chip" data-cat={e.kind === "transfer" ? "transfer" : e.category}>{e.kind === "transfer" ? "Remb." : CATEGORY_LABELS[e.category]}</span>
            <span class="row-main">
              <span class="row-title">{e.kind === "transfer" ? `${name(e.payerId)} → ${name(Object.keys(e.parts)[0] ?? "")}` : e.title}</span>
              <span class="muted">{e.kind === "transfer" ? "Remboursement" : `Payé par ${name(e.payerId)}`} · {formatDate(e.date)}</span>
            </span>
            <span class="amount">{money(e.amount)}</span>
          </a>
        </li>
      {/each}
    </ul>
  {/if}
  <a class="fab" href={`#/g/${group.id}/new`}>Ajouter une dépense</a>
{:else if tab === "balances"}
  <ul class="balances">
    {#each stats as s (s.id)}
      <li>
        <div class="balance-head">
          <span class="row-title">{name(s.id)}</span>
          <span class={s.net > 0 ? "pos" : s.net < 0 ? "neg" : "muted"}>{s.net > 0 ? "+" : ""}{money(s.net)}</span>
        </div>
        <div class="bar" aria-hidden="true">
          <span class={s.net >= 0 ? "fill pos" : "fill neg"} style={`width:${(Math.abs(s.net) / maxAbs) * 50}%;${s.net >= 0 ? "left:50%" : `right:50%`}`}></span>
        </div>
        <span class="muted small">A payé {money(s.paid)} · a consommé {money(used.get(s.id) ?? 0)}</span>
      </li>
    {/each}
  </ul>
  <p class="note">Un solde positif veut dire qu'on vous doit de l'argent.</p>
{:else}
  {#if transfers.length === 0}
    <section class="empty">
      <h2>Tout le monde est quitte</h2>
      <p>Il n'y a rien à rembourser.</p>
    </section>
  {:else}
    <p class="note">
      {transfers.length} virement{transfers.length > 1 ? "s" : ""} suffi{transfers.length > 1 ? "sent" : "t"} pour tout régler{naive > transfers.length ? `, au lieu de ${naive} avec la méthode simple` : ""}.
    </p>
    <ul class="list">
      {#each transfers as t (`${t.from}-${t.to}`)}
        <li class="row settle-row">
          <span class="row-main">
            <span class="row-title">{name(t.from)} <span class="arrow">→</span> {name(t.to)}</span>
            <span class="amount">{money(t.amount)}</span>
          </span>
          <button class="button small" onclick={() => store.recordTransfer(group.id, t.from, t.to, t.amount)}>Marquer payé</button>
        </li>
      {/each}
    </ul>
  {/if}
{/if}

{#if sharing}
  <ShareSheet {group} {transfers} onclose={() => (sharing = false)} />
{/if}

<script lang="ts">
  import { getContext, untrack } from "svelte";
  import { newId, today } from "../lib/ids";
  import { CATEGORY_LABELS, MODE_LABELS } from "../lib/labels";
  import { formatMoney, parseAmount, toInput } from "../lib/money";
  import { go } from "../lib/router.svelte";
  import { SplitError, owedShares } from "../lib/split";
  import type { Store } from "../lib/store.svelte";
  import type { Category, Expense, Group, SplitMode } from "../lib/types";

  let { group, expenseId }: { group: Group; expenseId: string | null } = $props();
  const store = getContext<Store>("store");

  // The form edits a snapshot taken when it opens.
  const existing = untrack(() => group.expenses.find((e) => e.id === expenseId));
  const order = untrack(() => group.members.map((m) => m.id));
  const isTransfer = existing?.kind === "transfer";

  let title = $state(existing?.title ?? "");
  let amountText = $state(existing ? toInput(existing.amount) : "");
  let payerId = $state(existing?.payerId ?? order[0] ?? "");
  let date = $state(existing?.date ?? today());
  let category = $state<Category>(existing?.category ?? "food");
  let mode = $state<SplitMode>(isTransfer ? "exact" : (existing?.mode ?? "equal"));
  let included = $state<Record<string, boolean>>(Object.fromEntries(order.map((id) => [id, existing ? id in existing.parts : true])));
  let shares = $state<Record<string, string>>(
    Object.fromEntries(order.map((id) => [id, existing?.mode === "shares" ? String(existing.parts[id] ?? 0) : "1"])),
  );
  let exacts = $state<Record<string, string>>(
    Object.fromEntries(order.map((id) => [id, existing?.mode === "exact" && existing.parts[id] !== undefined ? toInput(existing.parts[id]!) : ""])),
  );
  let receiverId = $state(isTransfer ? (Object.keys(existing!.parts)[0] ?? "") : "");
  let error = $state("");

  const amount = $derived(parseAmount(amountText));
  const money = (minor: number) => formatMoney(minor, group.currency);

  function build(): Expense {
    if (amount === null || amount <= 0) throw new SplitError("Saisissez un montant valide.");
    if (isTransfer) {
      if (!receiverId || receiverId === payerId) throw new SplitError("Choisissez qui reçoit le remboursement.");
      return { ...existing!, amount, payerId, date, parts: { [receiverId]: amount } };
    }
    if (!title.trim()) throw new SplitError("Donnez un titre à la dépense.");
    const parts: Record<string, number> = {};
    for (const id of order) {
      if (mode === "equal" && included[id]) parts[id] = 1;
      if (mode === "shares") {
        const n = Number(shares[id]);
        if (!Number.isInteger(n) || n < 0 || n > 99) throw new SplitError("Les parts sont des nombres entiers de 0 à 99.");
        if (n > 0) parts[id] = n;
      }
      if (mode === "exact" && exacts[id]?.trim()) {
        const v = parseAmount(exacts[id]!);
        if (v === null) throw new SplitError("Un des montants est invalide.");
        if (v > 0) parts[id] = v;
      }
    }
    const expense: Expense = { id: existing?.id ?? newId(), kind: "expense", title: title.trim(), amount, payerId, date, category, mode, parts };
    if (Object.keys(parts).length === 0) throw new SplitError("Choisissez au moins un participant.");
    owedShares(expense, order);
    return expense;
  }

  const preview = $derived.by(() => {
    try {
      return { shares: owedShares(build(), order), error: "" };
    } catch (e) {
      return { shares: {} as Record<string, number>, error: e instanceof Error ? e.message : "" };
    }
  });

  const exactSum = $derived(order.reduce((s, id) => s + (parseAmount(exacts[id] ?? "") ?? 0), 0));

  function save(event: SubmitEvent) {
    event.preventDefault();
    try {
      store.saveExpense(group.id, build());
      go(`/g/${group.id}`);
    } catch (e) {
      error = e instanceof Error ? e.message : "Erreur";
    }
  }

  function remove() {
    if (!existing || !confirm("Supprimer cette ligne ?")) return;
    store.deleteExpense(group.id, existing.id);
    go(`/g/${group.id}`);
  }
</script>

<section class="group-head">
  <a class="back" href={`#/g/${group.id}`}>{group.name}</a>
  <h1>{isTransfer ? "Remboursement" : existing ? "Modifier la dépense" : "Nouvelle dépense"}</h1>
</section>

<form class="card form" onsubmit={save}>
  {#if !isTransfer}
    <label class="field">
      <span>Titre</span>
      <input bind:value={title} placeholder="Dîner, essence, billets…" maxlength="120" />
    </label>
  {/if}
  <div class="grid-2">
    <label class="field">
      <span>Montant ({group.currency})</span>
      <input bind:value={amountText} inputmode="decimal" placeholder="0" />
    </label>
    <label class="field">
      <span>Date</span>
      <input type="date" bind:value={date} />
    </label>
  </div>
  <div class="grid-2">
    <label class="field">
      <span>{isTransfer ? "De" : "Payé par"}</span>
      <select bind:value={payerId}>
        {#each group.members as m (m.id)}<option value={m.id}>{m.name}</option>{/each}
      </select>
    </label>
    {#if isTransfer}
      <label class="field">
        <span>À</span>
        <select bind:value={receiverId}>
          {#each group.members as m (m.id)}<option value={m.id}>{m.name}</option>{/each}
        </select>
      </label>
    {/if}
  </div>

  {#if !isTransfer}
    <fieldset class="field">
      <legend>Catégorie</legend>
      <div class="chips">
        {#each Object.entries(CATEGORY_LABELS) as [id, label] (id)}
          <label class="chip-option" class:on={category === id}>
            <input type="radio" bind:group={category} value={id} />{label}
          </label>
        {/each}
      </div>
    </fieldset>

    <fieldset class="field">
      <legend>Répartition</legend>
      <div class="segmented" role="radiogroup">
        {#each Object.entries(MODE_LABELS) as [id, label] (id)}
          <label class:on={mode === id}><input type="radio" bind:group={mode} value={id} />{label}</label>
        {/each}
      </div>
      <ul class="split">
        {#each group.members as m (m.id)}
          <li>
            {#if mode === "equal"}
              <label class="check"><input type="checkbox" bind:checked={included[m.id]} />{m.name}</label>
            {:else if mode === "shares"}
              <span>{m.name}</span>
              <input class="mini" type="number" min="0" max="99" step="1" bind:value={shares[m.id]} aria-label={`Parts de ${m.name}`} />
            {:else}
              <span>{m.name}</span>
              <input class="mini" inputmode="decimal" placeholder="0" bind:value={exacts[m.id]} aria-label={`Montant de ${m.name}`} />
            {/if}
            <span class="muted share">{preview.shares[m.id] !== undefined ? money(preview.shares[m.id]!) : "—"}</span>
          </li>
        {/each}
      </ul>
      {#if mode === "exact" && amount}
        <p class="muted small">Réparti : {money(exactSum)} sur {money(amount)}{exactSum !== amount ? ` · reste ${money(amount - exactSum)}` : ""}</p>
      {/if}
      {#if mode === "equal" || mode === "shares"}
        <p class="muted small">Les centimes qui restent sont attribués un par un, pour que le total tombe juste.</p>
      {/if}
    </fieldset>
  {/if}

  {#if error}<p class="error" role="alert">{error}</p>{/if}
  <div class="actions">
    <button class="button primary" type="submit">Enregistrer</button>
    <a class="button ghost" href={`#/g/${group.id}`}>Annuler</a>
    {#if existing}<button class="button danger" type="button" onclick={remove}>Supprimer</button>{/if}
  </div>
</form>

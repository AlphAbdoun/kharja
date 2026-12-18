<script lang="ts">
  import { getContext } from "svelte";
  import { groupSpending } from "../lib/balances";
  import { CURRENCIES, formatMoney } from "../lib/money";
  import { go } from "../lib/router.svelte";
  import type { Store } from "../lib/store.svelte";
  import type { Currency } from "../lib/types";

  const store = getContext<Store>("store");

  let name = $state("");
  let currency = $state<Currency>("DZD");
  let people = $state(["", "", ""]);
  let error = $state("");

  function create(event: SubmitEvent) {
    event.preventDefault();
    const names = people.map((p) => p.trim()).filter(Boolean);
    if (!name.trim()) return (error = "Donnez un nom au groupe.");
    if (names.length < 2) return (error = "Ajoutez au moins deux personnes.");
    if (new Set(names.map((n) => n.toLowerCase())).size !== names.length) return (error = "Deux personnes portent le même nom.");
    const group = store.createGroup(name.trim(), currency, names);
    name = "";
    people = ["", "", ""];
    error = "";
    go(`/g/${group.id}`);
  }
</script>

<section class="intro">
  <h1>Qui doit combien à qui&nbsp;?</h1>
  <p>Notez les dépenses d'une sortie, d'un voyage ou d'une colocation. Kharja calcule les remboursements avec le moins de virements possible.</p>
</section>

{#if store.data.groups.length}
  <section class="stack">
    <h2 class="section-title">Vos groupes</h2>
    <ul class="cards">
      {#each store.data.groups as group (group.id)}
        <li>
          <a class="card group-card" href={`#/g/${group.id}`}>
            <span class="group-name">{group.name}</span>
            <span class="muted">{group.members.length} personnes · {group.expenses.filter((e) => e.kind === "expense").length} dépenses</span>
            <span class="amount">{formatMoney(groupSpending(group), group.currency)}</span>
          </a>
        </li>
      {/each}
    </ul>
  </section>
{/if}

<section class="stack">
  <h2 class="section-title">Nouveau groupe</h2>
  <form class="card form" onsubmit={create}>
    <label class="field">
      <span>Nom</span>
      <input bind:value={name} placeholder="Week-end à Tikjda" maxlength="80" />
    </label>
    <label class="field">
      <span>Devise</span>
      <select bind:value={currency}>
        {#each CURRENCIES as c (c)}<option value={c}>{c}</option>{/each}
      </select>
    </label>
    <fieldset class="field">
      <legend>Personnes</legend>
      {#each people as _, i (i)}
        <input bind:value={people[i]} placeholder={`Personne ${i + 1}`} maxlength="60" />
      {/each}
      <button type="button" class="link" onclick={() => people.push("")}>Ajouter une personne</button>
    </fieldset>
    {#if error}<p class="error" role="alert">{error}</p>{/if}
    <button class="button primary" type="submit">Créer le groupe</button>
  </form>
</section>

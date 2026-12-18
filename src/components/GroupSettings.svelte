<script lang="ts">
  import { getContext } from "svelte";
  import { newId } from "../lib/ids";
  import { CURRENCIES } from "../lib/money";
  import { go } from "../lib/router.svelte";
  import type { Store } from "../lib/store.svelte";
  import type { Group } from "../lib/types";

  let { group }: { group: Group } = $props();
  const store = getContext<Store>("store");

  let newName = $state("");
  let error = $state("");

  const used = $derived(
    new Set(group.expenses.flatMap((e) => [e.payerId, ...Object.keys(e.parts)])),
  );

  function addMember(event: SubmitEvent) {
    event.preventDefault();
    const name = newName.trim();
    if (!name) return;
    if (group.members.some((m) => m.name.toLowerCase() === name.toLowerCase())) return (error = "Ce nom existe déjà dans le groupe.");
    store.updateGroup(group.id, (g) => g.members.push({ id: newId(), name }));
    newName = "";
    error = "";
  }

  function removeMember(id: string) {
    store.updateGroup(group.id, (g) => (g.members = g.members.filter((m) => m.id !== id)));
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ version: 1, groups: [$state.snapshot(group)] }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kharja-${group.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function remove() {
    if (!confirm(`Supprimer « ${group.name} » de cet appareil ?`)) return;
    store.deleteGroup(group.id);
    go("/");
  }
</script>

<section class="group-head">
  <a class="back" href={`#/g/${group.id}`}>{group.name}</a>
  <h1>Réglages</h1>
</section>

<div class="card form">
  <label class="field">
    <span>Nom du groupe</span>
    <input value={group.name} maxlength="80" onchange={(e) => store.updateGroup(group.id, (g) => (g.name = e.currentTarget.value.trim() || g.name))} />
  </label>
  <label class="field">
    <span>Devise</span>
    <select value={group.currency} onchange={(e) => store.updateGroup(group.id, (g) => (g.currency = e.currentTarget.value as Group["currency"]))}>
      {#each CURRENCIES as c (c)}<option value={c}>{c}</option>{/each}
    </select>
  </label>
</div>

<h2 class="section-title">Personnes</h2>
<div class="card form">
  <ul class="members">
    {#each group.members as m (m.id)}
      <li>
        <input value={m.name} maxlength="60" aria-label="Nom" onchange={(e) => store.updateGroup(group.id, (g) => {
          const target = g.members.find((x) => x.id === m.id);
          if (target) target.name = e.currentTarget.value.trim() || target.name;
        })} />
        <button class="link" disabled={used.has(m.id) || group.members.length <= 2} title={used.has(m.id) ? "Cette personne apparaît dans des dépenses" : ""} onclick={() => removeMember(m.id)}>Retirer</button>
      </li>
    {/each}
  </ul>
  <form class="inline" onsubmit={addMember}>
    <input bind:value={newName} placeholder="Ajouter une personne" maxlength="60" />
    <button class="button" type="submit">Ajouter</button>
  </form>
  {#if error}<p class="error" role="alert">{error}</p>{/if}
</div>

<h2 class="section-title">Données</h2>
<div class="card form">
  <p class="muted">Tout est enregistré sur cet appareil uniquement.</p>
  <div class="actions">
    <button class="button" onclick={exportJson}>Exporter en JSON</button>
    <button class="button danger" onclick={remove}>Supprimer le groupe</button>
  </div>
</div>

<script lang="ts">
  import { getContext } from "svelte";
  import { groupSpending } from "../lib/balances";
  import { formatMoney } from "../lib/money";
  import { go } from "../lib/router.svelte";
  import { decodeGroup } from "../lib/share";
  import type { Store } from "../lib/store.svelte";

  let { payload }: { payload: string } = $props();
  const store = getContext<Store>("store");
  const pending = $derived(decodeGroup(payload));

  function accept(group: Awaited<ReturnType<typeof decodeGroup>>) {
    store.importGroup(group);
    go(`/g/${group.id}`);
  }
</script>

<section class="group-head">
  <h1>Groupe partagé</h1>
</section>

{#await pending}
  <p class="muted">Lecture du lien…</p>
{:then group}
  {@const local = store.group(group.id)}
  <div class="card form">
    <h2>{group.name}</h2>
    <p class="muted">
      {group.members.map((m) => m.name).join(", ")}<br />
      {group.expenses.length} lignes · {formatMoney(groupSpending(group), group.currency)}
    </p>
    {#if local}
      <p class="note">Ce groupe existe déjà sur cet appareil{local.updatedAt > group.updatedAt ? ", dans une version plus récente" : ""}. L'importer remplace la version locale.</p>
    {/if}
    <div class="actions">
      <button class="button primary" onclick={() => accept(group)}>{local ? "Remplacer" : "Ajouter à mes groupes"}</button>
      <a class="button ghost" href="#/">Annuler</a>
    </div>
  </div>
{:catch}
  <section class="empty">
    <p>Ce lien n'est pas valide ou a été coupé en le copiant.</p>
    <a class="button" href="#/">Retour aux groupes</a>
  </section>
{/await}

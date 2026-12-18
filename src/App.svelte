<script lang="ts">
  import { setContext } from "svelte";
  import ExpenseForm from "./components/ExpenseForm.svelte";
  import GroupPage from "./components/GroupPage.svelte";
  import GroupSettings from "./components/GroupSettings.svelte";
  import Home from "./components/Home.svelte";
  import ImportPage from "./components/ImportPage.svelte";
  import { Router } from "./lib/router.svelte";
  import { saveData } from "./lib/storage";
  import { Store } from "./lib/store.svelte";

  const store = new Store(localStorage, new URLSearchParams(location.search).has("demo"));
  const router = new Router();
  setContext("store", store);

  $effect(() => {
    saveData(localStorage, $state.snapshot(store.data));
  });

  const route = $derived(router.route);
  const group = $derived("id" in route ? store.group(route.id) : undefined);
</script>

<div class="app">
  <header class="topbar">
    <a class="brand" href="#/">
      <span class="mark" aria-hidden="true">K</span>
      <span>Kharja</span>
    </a>
    <span class="tag">Hors ligne · sans compte</span>
  </header>

  <main>
    {#if route.name === "import"}
      <ImportPage payload={route.payload} />
    {:else if route.name === "home"}
      <Home />
    {:else if !group}
      <section class="empty">
        <h1>Groupe introuvable</h1>
        <p>Il a peut-être été supprimé sur cet appareil.</p>
        <a class="button" href="#/">Retour aux groupes</a>
      </section>
    {:else if route.name === "group"}
      <GroupPage {group} tab={route.tab} />
    {:else if route.name === "expense"}
      {#key route.expenseId}
        <ExpenseForm {group} expenseId={route.expenseId} />
      {/key}
    {:else if route.name === "settings"}
      <GroupSettings {group} />
    {/if}
  </main>
</div>

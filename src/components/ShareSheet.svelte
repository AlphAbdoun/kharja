<script lang="ts">
  import { shareUrl } from "../lib/share";
  import { summaryText } from "../lib/summary";
  import type { Group, Transfer } from "../lib/types";

  let { group, transfers, onclose }: { group: Group; transfers: Transfer[]; onclose: () => void } = $props();

  let link = $state("");
  let copied = $state("");
  const summary = $derived(summaryText(group, transfers));

  $effect(() => {
    shareUrl(group, location.origin + location.pathname).then((url) => (link = url));
  });

  async function copy(text: string, what: string) {
    await navigator.clipboard.writeText(text);
    copied = what;
    setTimeout(() => (copied = ""), 2000);
  }

  async function nativeShare() {
    await navigator.share({ title: group.name, text: `${group.name} sur Kharja`, url: link });
  }
</script>

<div class="sheet-backdrop" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="share-title">
  <h2 id="share-title">Partager le groupe</h2>
  <p class="muted">Le lien contient tout le groupe. Rien n'est envoyé sur un serveur : la personne qui l'ouvre reçoit une copie sur son téléphone.</p>
  <div class="actions">
    <button class="button primary" disabled={!link} onclick={() => copy(link, "link")}>{copied === "link" ? "Lien copié" : "Copier le lien"}</button>
    {#if "share" in navigator}
      <button class="button" disabled={!link} onclick={nativeShare}>Envoyer…</button>
    {/if}
  </div>
  <h3>Résumé pour la discussion</h3>
  <pre class="summary">{summary}</pre>
  <div class="actions">
    <button class="button" onclick={() => copy(summary, "summary")}>{copied === "summary" ? "Résumé copié" : "Copier le résumé"}</button>
    <button class="button ghost" onclick={onclose}>Fermer</button>
  </div>
</div>

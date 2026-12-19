<script lang="ts">
  import { onDestroy } from "svelte";
  import { translate, type Locale } from "./site";
  let { lang, command }: { lang: Locale; command: string } = $props();
  const t = $derived(translate(lang));
  let message = $state(""),
    timer: ReturnType<typeof setTimeout>,
    code: HTMLElement;
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      message = t("Copied", "Tersalin");
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      message = "Ctrl/Cmd + C";
    }
    clearTimeout(timer);
    timer = setTimeout(() => (message = ""), 1800);
  }
  onDestroy(() => clearTimeout(timer));
</script>

<div class="command">
  <code bind:this={code}>{command}</code><button
    onclick={copy}
    aria-live="polite"
  >
    {message || t("Copy", "Salin")}
  </button>
</div>

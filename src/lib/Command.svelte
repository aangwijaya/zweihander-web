<script lang="ts">
  import { onDestroy, type Snippet } from "svelte";
  import { translate, type Locale } from "./site";
  let {
    lang,
    command,
    oncopied,
    children,
    prompt,
  }: {
    lang: Locale;
    command: string;
    oncopied?: () => void;
    children?: Snippet;
    prompt?: string;
  } = $props();
  const t = $derived(translate(lang));
  let message = $state(""),
    timer: ReturnType<typeof setTimeout>,
    code = $state<HTMLElement>();
  async function copy() {
    let copied = false;
    try {
      await navigator.clipboard.writeText(command);
      copied = true;
      message = t("Copied", "Tersalin");
    } catch {
      if (!code) return;
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      message = "Ctrl/Cmd + C";
    }
    if (copied) oncopied?.();
    clearTimeout(timer);
    timer = setTimeout(() => (message = ""), 1800);
  }
  onDestroy(() => clearTimeout(timer));
</script>

{#snippet copyButton()}
  <button type="button" onclick={copy} class="copy-btn" aria-live="polite">
    {message || t("Copy", "Salin")}
  </button>
{/snippet}
{#if children}
  <div class="console">
    <div class="picker">{@render children()}{@render copyButton()}</div>
    <div class="shell">
      <span aria-hidden="true">{prompt}</span><code bind:this={code}>
        {#each command.split(/(?<=\/)(?!\/)/) as part, i}{#if i > 0}<wbr
            />{/if}{part}{/each}
      </code>
    </div>
  </div>
{:else}
  <div class="command">
    <code bind:this={code}>{command}</code>{@render copyButton()}
  </div>
{/if}

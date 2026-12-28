<script lang="ts">
  import { onMount } from "svelte";
  import { initTerminal } from "./terminal.js";
  import { translate, type Locale, type Finding } from "./site";
  let {
    lang,
    onselect,
  }: { lang: Locale; onselect: (value: Finding | undefined) => void } =
    $props();
  const t = $derived(translate(lang));
  let root: HTMLDivElement;
  onMount(() =>
    initTerminal(root, lang === "id", (row: string[] | null, index: number) =>
      onselect(
        !row
          ? undefined
          : {
              name: row[0],
              location: row[2],
              exposure: row[1],
              access: row[4],
              index,
            },
      ),
    ),
  );
</script>

<div bind:this={root} class="report" id="zwkeys">
  <div class="toolbar">
    <label>
      {t("Sample", "Contoh")}
      <select aria-label={t("Sample report", "Contoh laporan")} data-area>
        <option value="Both">Code + Host</option><option>Code</option><option>
          Host
        </option>
      </select>
    </label>
    <input
      type="search"
      aria-label={t("Search Findings", "Cari Finding")}
      placeholder={t("/ Search Findings", "/ Cari Finding")}
      data-query
      autocomplete="off"
    />
    <a class="action" href="#exposure">
      {t("Who has access?", "Siapa yang punya akses?")} ↓
    </a>
  </div>
  <div class="zt">
    <div class="window">
      <button
        class="screen"
        type="button"
        aria-label="Zweihander TUI"
        aria-describedby="terminal-instructions terminal-summary"
      ></button>
    </div>
  </div>
  <div class="accessible">
    <p id="terminal-instructions">
      {t(
        "Use arrow keys to navigate, Enter for details and ? for help.",
        "Gunakan tombol panah untuk berpindah, Enter untuk rincian dan ? untuk bantuan.",
      )}
    </p>
    <dl id="terminal-summary" aria-live="polite" aria-atomic="true"></dl>
  </div>
  <div class="keys">
    {#each ["←", "↑", "↓", "→", "Enter", "Esc", "f", "?"] as key}<button
        data-key={key}
      >
        {key}
      </button>{/each}
  </div>
  <div class="status" role="status">
    <i class="status-dot" aria-hidden="true"></i><span data-status></span>
  </div>
</div>

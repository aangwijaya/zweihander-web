<script lang="ts">
  import { translate, type Locale } from "./site";
  import { onMount } from "svelte";
  let {
    lang,
    manual = false,
    selection,
  }: { lang: Locale; manual?: boolean; selection?: number } = $props();
  const t = $derived(translate(lang));
  const home = $derived(t("/", "/id"));
  const other = $derived(manual ? t("/docs-id", "/docs") : t("/id", "/"));
  let hash = $state("");
  function update() {
    hash = location.hash;
  }
  onMount(() => {
    update();
    document.documentElement.lang = lang;
  });
  const query = $derived(
    selection !== undefined && ["#exposure", "#demo"].includes(hash)
      ? "?finding=" + selection
      : "",
  );
</script>

<svelte:window onhashchange={update} />
<svelte:head>
  <title
    >Zweihander — {manual
      ? t("Documentation", "Dokumentasi")
      : t("Offline security audits", "Audit keamanan offline")}</title
  >
  <meta
    name="description"
    content={t(
      "Inspect code, Coding Agents and Linux hosts for exposed keys and risky settings with Zweihander.",
      "Periksa kunci yang terekspos dan konfigurasi berisiko pada kode, Coding Agent, dan server Linux dengan Zweihander.",
    )}
  />
</svelte:head>
<header>
  <a class="brand" href={(manual ? home : "") + "#overview"}>
    <svg viewBox="0 0 64 64" width="32" height="32" aria-hidden="true">
      <g fill="none" stroke="var(--red)" stroke-width="3.5">
        {#each ["M22 8L9 16V48L22 56", "M42 8L55 16V48L42 56"] as side}
          <path d={side} />
          <path class="brand-light" d={side} pathLength="1" stroke="#ff6679" />
        {/each}
      </g>
      <path
        fill="currentColor"
        d="M29 4H35L36 6L35 8H29L28 6ZM30 9H34V19H30ZM24 20H40L43 25H39L37 23H27L25 25H21ZM29 24H35V49L32 60L29 49Z"
      />
    </svg>
    Zweihander
  </a>
  <a href={(manual ? home : "") + "#demo"}>Demo</a>
  <a href={manual ? home + "#start" : t("/docs", "/docs-id")}>
    {#if manual && lang === "en"}
      <span class="full-label">Getting Started</span>
      <span class="short-label">Start</span>
    {:else}
      {manual ? "Mulai" : t("Docs", "Panduan")}
    {/if}
  </a>
  <a
    class="language"
    data-sveltekit-reload
    hreflang={t("id", "en")}
    aria-label={t("Bahasa Indonesia", "English")}
    href={other + query + hash}
  >
    {t("ID", "EN")}
  </a>
</header>

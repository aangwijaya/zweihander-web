<script lang="ts">
  import { overviewCopy, translate, type Locale } from "./site";
  import { onMount } from "svelte";
  let {
    lang,
    manual = false,
    selection,
  }: { lang: Locale; manual?: boolean; selection?: number } = $props();
  const t = $derived(translate(lang));
  const home = $derived(t("/", "/id"));
  const other = $derived(manual ? t("/docs-id", "/docs") : t("/id", "/"));
  const origin = "https://zweihander.wijayasakti.workers.dev";
  const url = $derived(origin + (manual ? t("/docs", "/docs-id") : home));
  const title = $derived(
    manual
      ? t("Zweihander documentation", "Dokumentasi Zweihander")
      : t(
          "Zweihander — Offline security audits",
          "Zweihander — Audit keamanan offline",
        ),
  );
  const description = $derived(
    manual
      ? t(
          "Install Zweihander, run your first offline audit, and see who can reach each Finding.",
          "Pelajari cara memasang Zweihander, menjalankan audit offline, dan membaca Exposure setiap Finding.",
        )
      : overviewCopy(lang),
  );
  const image = $derived(origin + "/share/zweihander-" + lang + ".jpg");
  const imageAlt = $derived(
    t(
      "Zweihander — Offline security audits for code, Coding Agents, and Linux servers.",
      "Zweihander — Audit keamanan offline untuk kode, Coding Agent, dan server Linux.",
    ),
  );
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
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={url} />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Zweihander" />
  <meta property="og:locale" content={t("en_US", "id_ID")} />
  <meta property="og:url" content={url} />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:image" content={image} />
  <meta property="og:image:type" content="image/jpeg" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={imageAlt} />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content={title} />
  <meta name="twitter:description" content={description} />
  <meta name="twitter:image" content={image} />
  <meta name="twitter:image:alt" content={imageAlt} />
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

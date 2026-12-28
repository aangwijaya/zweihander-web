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
  const image = $derived(origin + "/share/zweihander-museum-" + lang + ".jpg");
  const imageAlt = $derived(
    t(
      "Zweihander — Security audits. Offline. A silver sword stands under a warm spotlight.",
      "Zweihander — Audit keamanan. Offline. Pedang perak berdiri di bawah sorot cahaya hangat.",
    ),
  );
  let active = $state("overview");
  function track() {
    hash = location.hash;
    if (manual) return;
    const limit = Math.min(240, innerHeight * 0.35);
    active =
      ["start", "demo"].find(
        (id) =>
          (document.getElementById(id)?.getBoundingClientRect().top ??
            Infinity) <= limit,
      ) ?? "overview";
    if (
      scrollY > 0 &&
      innerHeight + scrollY >= document.documentElement.scrollHeight - 2
    )
      active = "start";
  }
  let hash = $state("");
  function update() {
    hash = location.hash;
  }
  onMount(() => {
    track();
    document.documentElement.lang = lang;
  });
  const query = $derived(
    selection !== undefined && ["#exposure", "#demo"].includes(hash)
      ? "?finding=" + selection
      : "",
  );
</script>

<svelte:window onhashchange={update} onscroll={track} onresize={track} />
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
  <a class="brand" href={(manual ? home : "") + "#overview"}> Zweihander </a>
  <nav>
    <a
      class:active={!manual && active === "overview"}
      href={(manual ? home : "") + "#overview"}
    >
      <small>01</small>{t("Overview", "Ringkasan")}
    </a>
    <a
      class:active={!manual && active === "demo"}
      href={(manual ? home : "") + "#demo"}
    >
      <small>02</small>Demo
    </a>
    <a
      class:active={!manual && active === "start"}
      href={(manual ? home : "") + "#start"}
    >
      <small>03</small>{t("Start", "Mulai")}
    </a>
    <a
      class:active={manual}
      href={manual ? "#install" : t("/docs", "/docs-id")}
    >
      {t("Docs", "Panduan")}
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
  </nav>
</header>

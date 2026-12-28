<script lang="ts">
  import Header from "./Header.svelte";
  import Install from "./Install.svelte";
  import Terminal from "./Terminal.svelte";
  import Patrol from "./Patrol.svelte";
  import {
    translate,
    overviewCopy,
    type Locale,
    type Finding,
    productTag,
    release,
  } from "./site";
  let { lang }: { lang: Locale } = $props();
  const t = $derived(translate(lang));
  const docs = $derived(t("/docs", "/docs-id"));
  const areas = $derived([
    [
      "Code",
      t(
        "Find secrets in a repository and server keys exposed in browser builds.",
        "Temukan secret dalam repositori dan kunci server yang masuk ke aplikasi browser.",
      ),
    ],
    [
      "Coding Agents",
      t(
        "Review sandbox settings, permissions and hooks on your machine.",
        "Tinjau pengaturan sandbox, izin, dan hook di komputer Anda.",
      ),
    ],
    [
      "Host",
      t(
        "Check SSH settings, open services and file permissions on Linux.",
        "Periksa pengaturan SSH, layanan terbuka, dan izin berkas di Linux.",
      ),
    ],
    [
      "Web",
      t(
        "Planned checks for headers and TLS on apps you verify you own.",
        "Rencana pemeriksaan header dan TLS pada aplikasi yang Anda verifikasi kepemilikannya.",
      ),
    ],
  ]);
  let patrol: Patrol;
  let finding = $state<Finding>();
</script>

<div class="home">
  <Header {lang} selection={finding?.index} />
  <main>
    <section id="overview">
      <h1>
        {t("Security audits.", "Audit keamanan.")}
        <i aria-label="Offline.">
          {#each [..."Offline."] as letter}<span aria-hidden="true">
              {letter}
            </span>{/each}
        </i>
      </h1>
      <p>{overviewCopy(lang)}</p>
      <section id="start" aria-label={t("Installation", "Instalasi")}>
        <Install {lang} oncopied={() => patrol?.strike()} />
      </section>
      <Patrol {lang} bind:this={patrol} />
    </section>
    <section id="areas">
      <details>
        <summary>{t("What gets checked?", "Apa yang diperiksa?")}</summary>
        <dl>
          {#each areas as [name, description], i}<dt>
              {name}
              {#if i === 3}
                <small>{t("Planned", "Direncanakan")}</small>{/if}
            </dt>
            <dd>{description}</dd>{/each}
        </dl>
      </details>
    </section>
    <section id="demo">
      <div class="row">
        <h2>{t("Audit demo", "Demo audit")}</h2>
        <small>{t("Simulated report", "Simulasi laporan")}</small>
      </div>
      <Terminal {lang} onselect={(value) => (finding = value)} />
    </section>
    <section id="exposure">
      {#if finding}<p>
          <strong>{finding.name} · {finding.exposure}</strong> — {finding.access}
        </p>{/if}
      <a href={docs + "#exposure"}>
        {t("Understanding Exposure", "Memahami Exposure")} →
      </a>
    </section>
  </main>
  <footer>
    <a href={release}>Zweihander {productTag} ↗</a><a href={docs}>
      {t("Documentation", "Dokumentasi")} →
    </a><a href="#overview">
      {t("Back to top", "Kembali ke atas")} ↑
    </a>
  </footer>
</div>

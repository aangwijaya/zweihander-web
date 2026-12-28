<script lang="ts">
  import Header from "./Header.svelte";
  import Command from "./Command.svelte";
  import Terminal from "./Terminal.svelte";
  import Sword from "./Sword.svelte";
  import {
    translate,
    overviewCopy,
    type Locale,
    type Finding,
    scanner,
    productTag,
    release,
    install,
    quickInstall,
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
      <Sword />
      <p>{overviewCopy(lang)}</p>
      <div class="links">
        <a href="#demo">{t("Try the demo", "Coba demo")} <b>↓</b></a><a
          href={scanner}
        >
          {t("Try in browser", "Coba di browser")} <b>↗</b>
        </a>
      </div>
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
    <section id="start">
      <h2>{t("Run it locally.", "Jalankan secara lokal.")}</h2>
      {#if quickInstall}
        <p>Linux (x86_64, aarch64)</p>
        <Command {lang} command={quickInstall.linux} />
        <p>
          {t(
            "Windows PowerShell (x86_64) · Code only",
            "Windows PowerShell (x86_64) · Khusus Code",
          )}
        </p>
        <Command {lang} command={quickInstall.windows} />
        <p>
          {t(
            "The scripts verify the download and run without sudo or administrator rights. Install the Host Scanner separately from the Linux archive.",
            "Skrip memverifikasi unduhan dan berjalan tanpa sudo atau hak administrator. Pasang Host Scanner secara terpisah dari arsip Linux.",
          )}
        </p>
      {/if}
      <p>
        <a href={docs + "#windows"}>
          {t("Windows (x86_64) · Code only", "Windows (x86_64) · Khusus Code")} →
        </a>
      </p>
      <p>
        {t(
          "macOS or source build with Cargo",
          "macOS atau kompilasi dari sumber dengan Cargo",
        )}
      </p>
      <Command {lang} command={install} />
      <p>{t("Inside your repository", "Di dalam repositori Anda")}</p>
      <Command {lang} command={"zwei"} />
      <a class="action" href={docs}>
        {t("Read the docs", "Baca dokumentasi")} →
      </a>
    </section>
  </main>
  <footer>
    <a href={release}>Zweihander {productTag} ↗</a><a href="#overview">
      {t("Back to top", "Kembali ke atas")} ↑
    </a>
  </footer>
</div>

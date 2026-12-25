<script lang="ts">
  import { onMount, tick } from "svelte";
  import Header from "./Header.svelte";
  import Command from "./Command.svelte";
  import Terminal from "./Terminal.svelte";
  import Sanctuary from "./Sanctuary.svelte";
  import Space from "#lib/Space.svelte";
  import { createMotion } from "./motion.js";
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
  const labels = $derived([
    t("Overview", "Ringkasan"),
    t("Areas", "Area"),
    "Demo",
    "Exposure",
    t("Getting Started", "Mulai"),
  ]);
  const ids = ["overview", "areas", "demo", "exposure", "start"];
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
  let active = $state(0),
    finding = $state<Finding>(),
    main: HTMLElement;
  let panels: HTMLElement[] = [];
  let motion: ReturnType<typeof createMotion> | undefined;
  function step(delta: number) {
    const target = motion?.target(active, delta) ?? active + delta;
    const next = ids[target];
    if (next) location.hash = next;
  }
  function atEdge(d: number) {
    if (motion?.moving()) return true;
    const p = panels[active];
    return d > 0
      ? p.scrollTop + p.clientHeight >= p.scrollHeight - 2
      : p.scrollTop <= 1;
  }
  let sum = 0,
    last = 0,
    lastStep = -Infinity,
    lastDirection = 0;
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ||
      !atEdge(Math.sign(e.deltaY))
    )
      return;
    e.preventDefault();
    const now = performance.now();
    if (now - last > 180 || Math.sign(sum) !== Math.sign(e.deltaY)) sum = 0;
    last = now;
    const direction = Math.sign(e.deltaY);
    // Group the burst of wheel events produced by one trackpad flick.
    // A change of direction always bypasses the burst window.
    if (direction === lastDirection && now - lastStep < 115) return;
    sum += e.deltaY * (e.deltaMode ? 30 : 1);
    if (Math.abs(sum) >= 42) {
      lastStep = now;
      lastDirection = direction;
      step(direction);
      sum = 0;
    }
  }
  let swipe: { x: number; y: number; up: boolean; down: boolean } | null = null;
  function touchstart(e: TouchEvent) {
    const p = e.touches[0];
    swipe =
      e.touches.length === 1
        ? { x: p.clientX, y: p.clientY, up: atEdge(-1), down: atEdge(1) }
        : null;
  }
  function touchend(e: TouchEvent) {
    if (!swipe) return;
    const p = e.changedTouches[0],
      dy = swipe.y - p.clientY;
    if (
      Math.abs(dy) > 55 &&
      Math.abs(dy) > Math.abs(swipe.x - p.clientX) &&
      (dy > 0 ? swipe.down : swipe.up)
    )
      step(Math.sign(dy));
    swipe = null;
  }
  function keydown(e: KeyboardEvent) {
    if (
      e.defaultPrevented ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      (e.target instanceof Element && e.target.closest("select,input,.screen"))
    )
      return;
    const d = (
      { PageDown: 1, ArrowDown: 1, ArrowUp: -1, PageUp: -1 } as Record<
        string,
        number
      >
    )[e.key];
    if (!d) return;
    e.preventDefault();
    if (atEdge(d)) step(d);
    else panels[active].scrollBy(0, d * panels[active].clientHeight * 0.7);
  }
  onMount(() => {
    panels = Array.from(main.querySelectorAll("section"));
    motion = createMotion(main, panels);
    const index = () => Math.max(0, ids.indexOf(location.hash.slice(1)));
    active = index();
    motion.transition(active, active);
    async function change() {
      const start = active;
      active = index();
      if (start === active) return;
      if (!motion?.reversing(start, active)) panels[active].scrollTop = 0;
      await tick();
      motion?.transition(start, active);
    }
    window.addEventListener("hashchange", change);
    main.addEventListener("wheel", wheel, { passive: false });
    return () => {
      window.removeEventListener("hashchange", change);
      main.removeEventListener("wheel", wheel);
      motion?.destroy();
    };
  });
</script>

<svelte:window onkeydown={keydown} />
<div class="home">
  <Space depth={active} />
  <Header {lang} selection={finding?.index} />
  <main
    id="tour"
    bind:this={main}
    ontouchstart={touchstart}
    ontouchend={touchend}
  >
    <div class="tour-panels">
      <section id="overview" class:active={active === 0} inert={active !== 0}>
        <div class="chapter hero">
          <h1>
            {t("Security audits.", "Audit keamanan.")} <span>Offline.</span>
          </h1>
          <div class="stage" aria-hidden="true">
            <div class="socket"></div>
          </div>
          <p>{overviewCopy(lang).replace("No uploads.", "No\u00a0uploads.")}</p>
          <a class="action" href="#areas">
            {t("Explore the audit", "Jelajahi audit")} <span>↓</span>
          </a>
        </div>
      </section>
      <section id="areas" class:active={active === 1} inert={active !== 1}>
        <div class="chapter">
          <div class="intro">
            <h2>{t("What gets checked?", "Apa yang diperiksa?")}</h2>
            <p>
              {t(
                "Zweihander reads local files and settings without changing them.",
                "Zweihander membaca berkas dan pengaturan lokal tanpa mengubahnya.",
              )}
            </p>
          </div>
          <div class="areas">
            {#each areas as [name, desc], i}<details name="area" open={i === 0}>
                <summary>
                  <i class="area-dot" aria-hidden="true"></i>
                  {name}
                  {#if i === 3}<small>
                      {t("Planned", "Direncanakan")}
                    </small>{/if}
                </summary>
                <p>{desc}</p>
              </details>{/each}
          </div>
          <a class="action" href="#demo">
            {t("Try the demo", "Coba demo")} <span>↓</span>
          </a>
        </div>
      </section>
      <section id="demo" class:active={active === 2} inert={active !== 2}>
        <Terminal {lang} onselect={(value) => (finding = value)} />
      </section>
      <section id="exposure" class:active={active === 3} inert={active !== 3}>
        <div class="chapter">
          <div class="intro">
            <h2>{t("Who has access?", "Siapa yang punya akses?")}</h2>
            <p>
              {t(
                "Exposure describes who could reach a Finding. If the context is unclear, Zweihander records an Assumption and lowers confidence.",
                "Exposure menjelaskan siapa yang bisa menjangkau suatu Finding. Jika konteksnya tidak jelas, Zweihander mencatat Assumption dan menurunkan tingkat keyakinan.",
              )}
            </p>
          </div>
          <div class="finding">
            <a href="#demo" class="back">
              ↑ {t("Simulated Finding", "Simulasi Finding")}
            </a>
            <h3>{finding?.name}</h3>
            <code>{finding?.location}</code>
            <div class="track"><i></i></div>
            <strong>{finding?.exposure}</strong>
            <p>{finding?.access}</p>
          </div>
          <a class="action" href="#start">{labels[4]} ↓</a>
        </div>
      </section>
      <section id="start" class:active={active === 4} inert={active !== 4}>
        <div class="chapter">
          <div class="intro">
            <h2>{t("Run it locally.", "Jalankan secara lokal.")}</h2>
            <p>
              {t(
                "Install the CLI or try Code checks in your browser with a local folder or ZIP file.",
                "Pasang CLI atau coba pemeriksaan Code di browser dengan folder lokal atau berkas ZIP.",
              )}
            </p>
            <a class="action" href={scanner}>
              {t("Try it in the browser", "Coba di browser")} ↗
            </a>
          </div>
          <div class="start">
            <h3>
              <i class="finish-dot" aria-hidden="true"></i>{t(
                "Install",
                "Instalasi",
              )}
            </h3>
            <a href={release}>
              Zweihander {productTag} · {t(
                "Linux binaries",
                "Unduh untuk Linux",
              )} ↗
            </a>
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
            {:else}
              <p>
                {t(
                  "One-line installers for Linux and Windows are planned for v0.2.6. Use the release archives for now.",
                  "Installer satu baris untuk Linux dan Windows direncanakan untuk v0.2.6. Untuk saat ini, gunakan arsip rilis.",
                )}
              </p>
            {/if}
            <p>
              <a href={docs + "#windows"}>
                {t(
                  "Windows (x86_64) · Code only",
                  "Windows (x86_64) · Khusus Code",
                )} →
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
          </div>
        </div>
      </section>
    </div>
    <Sanctuary />
  </main>
  <footer>
    <span aria-live="polite" id="counter">0{active + 1} / 05</span>
    <nav aria-label={t("Sections", "Bagian")}>
      {#each ids as id, i}<a
          href={"#" + id}
          aria-current={active === i ? "step" : undefined}
        >
          {labels[i]}
        </a>{/each}
    </nav>
    <button
      disabled={active === 0}
      onclick={() => step(-1)}
      aria-label={t("Previous", "Sebelumnya")}
    >
      ↑
    </button>
    <button
      disabled={active === ids.length - 1}
      onclick={() => step(1)}
      aria-label={t("Next", "Berikutnya")}
    >
      ↓
    </button>
  </footer>
</div>

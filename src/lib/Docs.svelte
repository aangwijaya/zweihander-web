<script lang="ts">
  import Patrol from "./Patrol.svelte";
  import Install from "./Install.svelte";
  import Header from "./Header.svelte";
  import Command from "./Command.svelte";
  import {
    translate,
    type Locale,
    productTag,
    release,
    install,
    windowsArchive,
    windowsDownload,
  } from "./site";
  let patrol: Patrol;
  let { lang }: { lang: Locale } = $props();
  const t = $derived(translate(lang));
  const home = $derived(t("/", "/id"));
  const chapters = $derived([
    ["install", t("Installation", "Instalasi")],
    ["code", t("Code and Coding Agents", "Code dan Coding Agents")],
    ["host", "Host"],
    ["report", t("Reading a report", "Membaca laporan")],
    ["exposure", "Exposure"],
    ["privacy", t("Privacy and limits", "Privasi dan batasan")],
  ]);

  let toc: HTMLElement;
  let toggle: HTMLButtonElement;
  let expanded = $state(false);
  let current = $state(0);

  function trackChapter() {
    const atEnd =
      window.scrollY + window.innerHeight >=
      document.documentElement.scrollHeight - 2;
    current = atEnd
      ? chapters.length - 1
      : Math.max(
          0,
          chapters.findLastIndex(
            ([id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ??
                Infinity) <= 130,
          ),
        );
  }

  function dismiss(event: Event) {
    if (expanded && !toc.contains(event.target as Node)) expanded = false;
  }
  function escape(event: KeyboardEvent) {
    if (expanded && event.key === "Escape") {
      expanded = false;
      toggle.focus();
    }
  }
  $effect(() => {
    trackChapter();
  });
</script>

<svelte:window
  onscroll={trackChapter}
  onresize={trackChapter}
  onpointerdown={dismiss}
  onfocusin={dismiss}
  onkeydown={escape}
/>

<div class="docs">
  <Header {lang} manual />
  <main>
    <div class="docs-title">
      <h1>{t("Documentation", "Dokumentasi")}</h1>
      <Patrol {lang} manual bind:this={patrol} />
    </div>
    <div class="manual">
      <nav bind:this={toc} aria-label={t("Contents", "Daftar isi")}>
        <button
          class="toc-toggle"
          bind:this={toggle}
          aria-expanded={expanded}
          aria-controls="chapters"
          onclick={() => (expanded = !expanded)}
        >
          {t("Contents", "Daftar isi")}
          <span>{chapters[current][1]}</span>
          <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 0h3v2h2v2h2V2h2V0h3v3h-2v2H8v2H4V5H2V3H0Z"
            />
          </svg>
        </button>
        <div id="chapters">
          {#each chapters as [id, name], i}
            <a
              href={"#" + id}
              class:active={current === i}
              aria-current={current === i ? "location" : undefined}
              onclick={() => (expanded = false)}
            >
              <span>0{i + 1}</span>{name}
            </a>
          {/each}
        </div>
      </nav>
      <article>
        <section id="install">
          <h2>{chapters[0][1]}</h2>
          <Install {lang} oncopied={() => patrol?.strike()} />
          <p>
            {t(
              "Zweihander is a read-only security auditor for developers. On Linux, download the archive for x86_64 or aarch64. Check the archive against SHA256SUMS, extract it, and place zwei on your PATH.",
              "Zweihander adalah auditor keamanan baca-saja untuk developer. Di Linux, unduh arsip x86_64 atau aarch64. Cocokkan arsip dengan SHA256SUMS, ekstrak, lalu letakkan zwei di PATH.",
            )}
          </p>
          <a href={release}>
            Zweihander {productTag} · {t("Linux binaries", "Unduh untuk Linux")} ↗
          </a>
          <p>
            {t(
              "On macOS or to build from source, install with Cargo.",
              "Di macOS atau untuk kompilasi dari sumber, gunakan Cargo.",
            )}
          </p>
          <Command oncopied={() => patrol?.strike()} {lang} command={install} />
          <p>
            {t(
              "Run this in your repository to open the terminal UI.",
              "Jalankan dari dalam repositori untuk membuka antarmuka terminal.",
            )}
          </p>
          <Command oncopied={() => patrol?.strike()} {lang} command={"zwei"} />
          <h3 id="windows">Windows (x86_64)</h3>
          <p>
            {t(
              "The native Windows build supports Code scans and the Code TUI. Run Coding Agents and Host scans through WSL.",
              "Versi Windows native mendukung pemindaian Code dan TUI Code. Jalankan pemindaian Coding Agents dan Host melalui WSL.",
            )}
          </p>
          <a href={windowsDownload}>
            {t("Download the Windows ZIP", "Unduh ZIP untuk Windows")} ↗
          </a>
          <p>
            {t(
              "Compare the PowerShell output with SHA256SUMS from the release before extracting the ZIP.",
              "Cocokkan hasil dari PowerShell dengan SHA256SUMS pada halaman rilis sebelum mengekstrak ZIP.",
            )}
            <a href={release}>{t("Release files", "Berkas rilis")} ↗</a>
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={"Get-FileHash .\\" + windowsArchive}
          />
          <p>
            {t(
              "From the extracted folder, pass your project path to zwei.exe. The executable is unsigned, so Windows SmartScreen may show a warning.",
              "Dari folder hasil ekstraksi, berikan path proyek ke zwei.exe. Berkas ini belum ditandatangani secara digital sehingga Windows SmartScreen dapat menampilkan peringatan.",
            )}
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={'.\\zwei.exe code "C:\\path\\to\\repo"'}
          />
        </section>
        <section id="code">
          <h2>{chapters[1][1]}</h2>
          <p>
            {t(
              "Check the current project for committed secrets, unsafe configuration and server keys in client code. Replace the dot with the path to another project if needed.",
              "Periksa proyek saat ini untuk menemukan secret yang masuk ke repositori, konfigurasi berisiko, dan kunci server pada kode klien. Ganti titik dengan lokasi proyek lain bila perlu.",
            )}
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={"zwei code ."}
          />
          <p>
            {t(
              "Review sandbox permissions, approval settings, MCP servers and hooks for the current user’s Coding Agents.",
              "Tinjau izin sandbox, pengaturan persetujuan, server MCP, dan hook Coding Agent milik pengguna saat ini.",
            )}
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={"zwei coding-agents"}
          />
        </section>
        <section id="host">
          <h2>{chapters[2][1]}</h2>
          <p>
            {t(
              "On your Linux server, install the Host Scanner from the extracted release archive. The binary must be owned by root in a directory only root can write to.",
              "Di server Linux Anda, pasang Host Scanner dari arsip rilis yang telah diekstrak. Binary harus dimiliki root di direktori yang hanya bisa ditulis oleh root.",
            )}
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={"sudo install -o root -g root -m 0755 zwei-host /usr/local/bin/"}
          />
          <p>
            {t(
              "Run as your regular user. The CLI requests sudo before opening the TUI. Add --no-sudo to run without root. Checks that need elevated access are skipped.",
              "Jalankan sebagai pengguna biasa. CLI meminta sudo sebelum membuka TUI. Tambahkan --no-sudo untuk menjalankan tanpa root. Pemeriksaan yang membutuhkan akses lebih tinggi akan dilewati.",
            )}
          </p>
          <Command
            oncopied={() => patrol?.strike()}
            {lang}
            command={"zwei host"}
          />
          <p>
            {t(
              "Host checks include SSH settings, listening services, firewall configuration and file permissions.",
              "Pemeriksaan Host mencakup pengaturan SSH, layanan yang membuka port, konfigurasi firewall, dan izin berkas.",
            )}
          </p>
        </section>
        <section id="report">
          <h2>{chapters[3][1]}</h2>
          <p>
            {t(
              "Each Rule checks one condition. A Finding is a lead to investigate. Review its location, masked evidence and confidence before deciding what to change.",
              "Setiap Rule memeriksa satu kondisi. Finding adalah petunjuk untuk ditelusuri. Tinjau lokasi, bukti tersamar, dan tingkat keyakinannya sebelum menentukan perubahan.",
            )}
          </p>
          <p>
            {t(
              "In the terminal, switch panels with Tab, move with the arrow keys and press Enter on a Finding to see details. Use / to search, f to filter, e to export and ? for help.",
              "Di terminal, pindah panel dengan Tab, gunakan tombol panah untuk berpindah, lalu tekan Enter pada Finding untuk melihat detail. Gunakan / untuk mencari, f untuk menyaring, e untuk ekspor, dan ? untuk bantuan.",
            )}
          </p>
          <a href={home + "#demo"}>
            {t("Explore a simulated report", "Coba simulasi laporan")} →
          </a>
        </section>
        <section id="exposure">
          <h2>{chapters[4][1]}</h2>
          <p>
            {t(
              "Outside Findings come first. They can be reached without an existing foothold in your infrastructure. Inside Findings require network or local access.",
              "Outside Finding ditampilkan lebih dulu karena bisa dijangkau tanpa akses awal ke infrastruktur. Inside Finding membutuhkan akses jaringan atau akses lokal.",
            )}
          </p>
          <dl>
            {#each [["internet", "Anyone on the internet", "Siapa saja di internet"], ["repo", "Someone who can modify the repository or a dependency", "Pihak yang bisa mengubah repositori atau dependensi"], ["content", "Someone who controls content read by a Coding Agent or LLM App", "Pihak yang mengendalikan konten yang dibaca Coding Agent atau LLM App"], ["network", "Someone on the same network or traffic path", "Pihak di jaringan atau jalur lalu lintas yang sama"], ["local", "Someone with an account on the host", "Pemilik akun di host"]] as [key, en, id]}<dt>
                {key}
              </dt>
              <dd>{t(en, id)}</dd>{/each}
          </dl>
          <p>
            {t(
              "When context is missing, Zweihander records an Assumption and lowers confidence. Review it against your deployment.",
              "Jika konteks tidak lengkap, Zweihander mencatat Assumption dan menurunkan tingkat keyakinan. Cocokkan dengan kondisi deployment Anda.",
            )}
          </p>
        </section>
        <section id="privacy">
          <h2>{chapters[5][1]}</h2>
          <p>
            {t(
              "Audits run locally without uploads, accounts or telemetry. Network access requires an explicit flag. Zweihander reads files without running your project or changing it. Settings stored only in a remote dashboard are outside its view.",
              "Audit berjalan lokal tanpa unggahan, akun, atau telemetri. Akses jaringan memerlukan opsi eksplisit. Zweihander membaca berkas tanpa menjalankan atau mengubah proyek. Pengaturan yang hanya tersimpan di dasbor jarak jauh tidak terlihat.",
            )}
          </p>
          <p>
            {t(
              "A clean report means no Rule matched. It does not guarantee security.",
              "Laporan bersih berarti tidak ada Rule yang cocok. Keamanan sistem tetap perlu ditinjau.",
            )}
          </p>
        </section>
        <a href="#install">
          {t("Back to installation", "Kembali ke instalasi")} ↑
        </a>
      </article>
    </div>
  </main>
</div>

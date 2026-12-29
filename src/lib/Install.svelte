<script lang="ts">
  import { onMount } from "svelte";
  import {
    translate,
    type Locale,
    install,
    quickInstall,
    linuxDownload,
    windowsDownload,
    repository,
    productTag,
    release,
  } from "./site";
  import Command from "./Command.svelte";
  let { lang, oncopied }: { lang: Locale; oncopied: () => void } = $props();
  const t = $derived(translate(lang));
  const options = {
    linux: {
      name: "Linux x64",
      cmd: quickInstall?.linux,
      url: linuxDownload("x86_64"),
      format: ".tar.gz",
    },
    arm: {
      name: "Linux ARM64",
      cmd: quickInstall?.linux,
      url: linuxDownload("aarch64"),
      format: ".tar.gz",
    },
    win: {
      name: "Windows x64",
      cmd: quickInstall?.windows,
      url: windowsDownload,
      format: "ZIP",
    },
    mac: {
      name: "macOS",
      cmd: install,
      url: repository + "/archive/refs/tags/" + productTag + ".tar.gz",
      format: ".tar.gz",
    },
  };
  let platform = $state<keyof typeof options>("linux");
  onMount(() => {
    const ua = navigator.userAgent;
    if (/Windows/.test(ua)) platform = "win";
    else if (/Macintosh/.test(ua)) platform = "mac";
    else if (/Linux.*(aarch64|arm64)/i.test(ua)) platform = "arm";
  });
  const option = $derived(options[platform]);
</script>

<div class="install">
  {#snippet picker()}
    <label>
      {t("Install on", "Instal di")}
      <select bind:value={platform}>
        {#each Object.entries(options) as [key, item]}<option value={key}>
            {item.name}
          </option>{/each}
      </select>
    </label>
  {/snippet}
  {#if option.cmd}
    {#key platform}<Command
        {lang}
        command={option.cmd}
        {oncopied}
        prompt={platform === "win" ? "PS>" : "$"}
      >
        {@render picker()}
      </Command>{/key}
  {:else}
    <div class="picker">
      {@render picker()}<a href={release}>
        {t("Release files", "Berkas rilis")} ↗
      </a>
    </div>
  {/if}
  <div class="fine">
    <span>
      {platform === "win"
        ? t(
            "PowerShell · On Windows, scans code only",
            "PowerShell · Di Windows hanya memindai kode",
          )
        : platform === "mac"
          ? "Cargo"
          : "Shell"} · {t("Run", "Jalankan")} <code>zwei</code>
      {t("inside a repo.", "di dalam repo.")}
    </span>
    <a class="download" href={option.url}>
      <b aria-hidden="true">↓</b>{platform === "mac"
        ? t("Source", "Kode sumber")
        : t("Download", "Unduh")}
      {option.format}
    </a>
  </div>
</div>

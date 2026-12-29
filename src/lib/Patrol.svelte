<script lang="ts">
  import { onMount } from "svelte";
  import { createPatrol } from "./patrol.js";
  import { translate, type Locale } from "./site";
  let { lang, manual = false }: { lang: Locale; manual?: boolean } = $props();
  const t = $derived(translate(lang));
  let bridge: HTMLButtonElement, canvas: HTMLCanvasElement;
  let player: ReturnType<typeof createPatrol> | undefined;
  let selected = $state(0);
  const steps = $derived([
    [
      "Finding",
      t(
        "Public variable exposes a secret",
        "Variabel publik memaparkan secret",
      ),
      t("Sample", "Contoh") +
        " · .env.production:8 · NEXT_PUBLIC_STRIPE_SECRET_KEY · FAKE…(24)",
    ],
    [
      "Exposure",
      "Exposure · internet",
      t(
        "Anyone can download the app's JavaScript and read this secret.",
        "Siapa pun bisa mengunduh JavaScript aplikasi dan membaca secret ini.",
      ),
    ],
    [
      t("Next step", "Tindakan"),
      t("Rotate the key", "Ganti kunci"),
      t(
        "Keep the new secret on the server and rename the variable without NEXT_PUBLIC_.",
        "Simpan secret baru di server dan ganti nama variabelnya tanpa NEXT_PUBLIC_.",
      ),
    ],
  ]);
  onMount(() => {
    player = createPatrol(canvas, bridge);
    return () => player?.destroy();
  });
  export function strike() {
    player?.strike();
  }
</script>

<button
  type="button"
  class="art"
  bind:this={bridge}
  aria-label={t(
    "Move the knight by clicking the bridge or using the arrow keys",
    "Klik jembatan atau gunakan tombol panah untuk menggerakkan ksatria",
  )}
>
  <canvas
    class="patrol"
    width="850"
    height="192"
    aria-hidden="true"
    bind:this={canvas}
  ></canvas>
  <span class="hint">
    {manual
      ? t("Tap the bridge to move", "Ketuk jembatan untuk berjalan")
      : t(
          "Click the bridge to walk · Copy the command to swing the sword",
          "Klik jembatan untuk berjalan · Salin perintah untuk mengayunkan pedang",
        )}
  </span>
</button>
{#if !manual}
  <div
    class="story"
    role="group"
    aria-label={t("Sample Finding", "Contoh Finding")}
  >
    {#each steps as item, i}<button
        type="button"
        aria-pressed={selected === i}
        onclick={(event) => {
          selected = i;
          player?.step(event.currentTarget);
        }}
      >
        <span>0{i + 1}</span>{item[0]}
      </button>{/each}
  </div>
  <div class="readout" aria-live="polite">
    {#key selected}<div class="enter">
        <h3>{steps[selected][1]}</h3>
        <div>{steps[selected][2]}</div>
      </div>{/key}
  </div>
{/if}

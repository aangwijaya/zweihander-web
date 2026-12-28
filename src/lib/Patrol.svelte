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
      t("Key in browser bundle", "Kunci di bundel browser"),
      t("Sample", "Contoh") +
        " · .env.production:8 · NEXT_PUBLIC_API_KEY=EXAMPLE••••",
    ],
    [
      "Exposure",
      "Exposure · internet",
      t(
        "Anyone can download the public app’s JavaScript and read this server key.",
        "Siapa pun dapat mengunduh JavaScript aplikasi publik dan membaca kunci server ini.",
      ),
    ],
    [
      t("Next step", "Tindakan"),
      t("Rotate the key", "Ganti kunci"),
      t(
        "Keep its replacement on the server and remove the old key from the browser bundle.",
        "Simpan kunci baru di server dan hapus kunci lama dari bundel browser.",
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
          "Tap the bridge or a step to move · Copy to strike",
          "Ketuk untuk berjalan · Salin untuk menebas",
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

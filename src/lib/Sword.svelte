<script lang="ts">
  import { onMount } from "svelte";
  import { animateSword } from "./pixel.js";
  let canvas: HTMLCanvasElement;
  onMount(() => animateSword(canvas));
</script>

<canvas
  class="sword"
  aria-hidden="true"
  width="406"
  height="228"
  bind:this={canvas}
></canvas>

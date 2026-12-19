<script lang="ts">
  import { onMount } from "svelte";

  let {
    depth,
    onpan,
  }: { depth: number; onpan: (x: number, y: number) => void } = $props();
  let canvas: HTMLCanvasElement;

  onMount(() => {
    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;
    const ctx = context;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      time = 0;
    let position = depth,
      speed = 0;
    let targetX = 0,
      targetY = 0,
      panX = 0,
      panY = 0;

    function follow(event: PointerEvent) {
      if (reduced.matches || event.pointerType !== "mouse" || !width || !height)
        return;
      // Move the scene opposite the viewer, with less travel on small screens.
      targetX = (1 - (2 * event.clientX) / width) * Math.min(6, width * 0.005);
      targetY =
        (1 - (2 * event.clientY) / height) * Math.min(4, height * 0.005);
    }

    function center() {
      targetX = targetY = 0;
    }

    // A fixed volume keeps the same particles in view when reversing.
    let seed = 91;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const dust = Array.from({ length: 1100 }, () => ({
      x: random() - 0.5,
      y: random() - 0.5,
      z: random(),
      size: 0.55 + random() ** 3 * 1.6,
      phase: random() * Math.PI * 2,
    }));

    // Tile a single low-resolution noise texture across two drifting layers.
    const mist = document.createElement("canvas");
    mist.width = 512;
    mist.height = 256;
    const fog = mist.getContext("2d")!;
    const pixels = fog.createImageData(mist.width, mist.height);
    const field = Float32Array.from({ length: 256 * 128 }, random);
    function noise(x: number, y: number, n: number) {
      const i = Math.floor(x),
        j = Math.floor(y);
      const smooth = (a: number) => a * a * (3 - 2 * a);
      const u = smooth(x - i),
        v = smooth(y - j);
      const sample = (a: number, b: number) =>
        field[(a % n) + 256 * (b % (n / 2))];
      return (
        (1 - v) * ((1 - u) * sample(i, j) + u * sample(i + 1, j)) +
        v * ((1 - u) * sample(i, j + 1) + u * sample(i + 1, j + 1))
      );
    }
    for (let y = 0; y < mist.height; y++)
      for (let x = 0; x < mist.width; x++) {
        const u = x / mist.width,
          v = y / mist.height;
        const bend = 0.076 * noise(8 * u, 4 * v, 8);
        let density = 0,
          weight = 1;
        for (let n = 4; n <= 128; n *= 2) {
          density += weight * noise(n * u, n * (v + bend) * 0.5, n);
          weight *= 0.56;
        }
        const i = 4 * (x + y * mist.width);
        pixels.data[i] = 178;
        pixels.data[i + 1] = 191;
        pixels.data[i + 2] = 201;
        pixels.data[i + 3] =
          255 *
          Math.max(0, (density - 0.58) * 0.93) ** 1.75 *
          Math.sin(Math.PI * v) ** 2;
      }
    fog.putImageData(pixels, 0, 0);
    const pattern = ctx.createPattern(mist, "repeat-x");

    function sanctuary() {
      const intensity = 1 - 0.42 * Math.min(1, position);
      ctx.globalAlpha = intensity;
      const mobile = width <= 760;
      const x = width * (mobile ? 0.53 : 0.73) + panX * 1.6;
      const light = ctx.createRadialGradient(x, 0, 0, x, 0, height * 0.87);
      light.addColorStop(0, "#788a9c45");
      light.addColorStop(1, "#0000");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, width, height);
      const span = mobile ? width * 1.5 : width;
      for (let i = 0; i < 13; i++) {
        const start = x + span * (0.06 + i * 0.018);
        const beam = ctx.createLinearGradient(
          start,
          0,
          x - span * 0.19,
          height * 0.9,
        );
        beam.addColorStop(0, "#afc1d0");
        beam.addColorStop(1, "#8ca0a800");
        ctx.globalAlpha = intensity * (i % 4 === 0 ? 0.052 : 0.019);
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(start, 0);
        ctx.lineTo(start + span * (0.009 + (i % 3) * 0.006), 0);
        ctx.lineTo(start - span * 0.23, height);
        ctx.lineTo(start - span * 0.42, height);
        ctx.fill();
      }
      function layer(y: number, h: number, opacity: number, rate: number) {
        if (!pattern) return;
        const tile = span * (1.46 + 0.06 * position);
        const dx = time * rate + panX * 3 + position * 24;
        const top = height * (y - h / 2) + panY * 2;
        ctx.globalAlpha = opacity * intensity;
        pattern.setTransform(
          new DOMMatrix([
            tile / mist.width,
            0,
            0,
            (height * h) / mist.height,
            dx,
            top,
          ]),
        );
        ctx.fillStyle = pattern;
        ctx.fillRect(0, top, width, height * h);
      }
      layer(0.76, 0.65, 0.27, 6);
      layer(0.89, 0.43, 0.22, -9);
      ctx.globalAlpha = 1;
    }

    function draw(now: number) {
      frame = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      const still = reduced.matches;
      const moving =
        Math.abs(position - depth) + Math.abs(speed) > 0.001 ||
        Math.abs(targetX - panX) + Math.abs(targetY - panY) > 0.02;
      if (!still && !document.hidden) frame = requestAnimationFrame(draw);
      if (!still && !moving && dt < 1 / 24) return;
      last = now;
      if (still) center();
      const ease = still ? 1 : 1 - Math.exp(-9 * dt);
      panX += (targetX - panX) * ease;
      panY += (targetY - panY) * ease;
      onpan(panX, panY);
      // A critically damped spring retains momentum across quick scrolls.
      const offset = position - depth;
      const acceleration = speed + 8 * offset;
      const decay = Math.exp(-8 * dt);
      position = still ? depth : depth + (offset + acceleration * dt) * decay;
      speed = still ? 0 : (speed - 8 * acceleration * dt) * decay;
      if (!still) time += dt;

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, width, height);
      sanctuary();
      const count = Math.min(
        dust.length,
        Math.max(145, (width * height) / 2700),
      );
      const cx = width / 2,
        cy = height * 0.49;
      const travel = position * 0.27;
      ctx.fillStyle = "#d6dce1";
      for (let i = 0; i < count; i++) {
        const p = dust[i];
        const z = (p.z + 3 - travel) % 1;
        const distance = 0.16 + z;
        const dx =
          (p.x * width + panX + 6 * Math.sin(time * 0.16 + p.phase)) / distance;
        const dy =
          ((((p.y + 0.5 + 1 - (((time * (4 + 6 * p.z)) / height) % 1)) % 1) -
            0.5) *
            height +
            panY +
            5 * Math.cos(time * 0.13 + p.phase)) /
          distance;
        if (
          Math.abs(dx) > cx + 50 ||
          Math.abs(dy + cy - height / 2) > height / 2 + 50
        )
          continue;
        const size = p.size / Math.sqrt(distance);
        const shimmer = 0.8 + 0.2 * Math.sin(time * 0.6 + p.phase);
        ctx.globalAlpha =
          Math.min(0.62, 0.11 + size * 0.16) *
          shimmer *
          Math.min(1, z * 10, (1 - z) * 6);
        const x = cx + dx,
          y = cy + dy;
        ctx.globalAlpha *= Math.max(
          0,
          Math.min(1, (0.5 - Math.abs((dy * distance) / height)) * 16),
        );
        ctx.fillRect(x, y, size * 0.78, size * 1.27);
      }
      ctx.globalAlpha = 1;
    }

    function refresh() {
      cancelAnimationFrame(frame);
      last = 0;
      draw(performance.now());
    }
    const observer = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      refresh();
    });
    observer.observe(canvas);
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", center);
    window.addEventListener("blur", center);
    reduced.addEventListener("change", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", center);
      window.removeEventListener("blur", center);
      reduced.removeEventListener("change", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  });
</script>

<canvas bind:this={canvas} aria-hidden="true"></canvas>

<style>
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: -1;
    pointer-events: none;
    mask-image: linear-gradient(transparent, black 17%, black 83%, transparent);
  }
</style>

// Interpolate the same linear keyframes as the SVG glint, including reverse playback.
export function sampleTrail(points, progress) {
  const index = progress * (points.length - 1);
  const a = points[Math.floor(index)],
    b = points[Math.ceil(index)];
  const f = index % 1;
  return {
    x: a.x + f * (b.x - a.x),
    y: a.y + f * (b.y - a.y),
    opacity: a.opacity + f * (b.opacity - a.opacity),
  };
}

export function createAshTrail(canvas) {
  const ctx = canvas.getContext("2d");
  const history = [],
    embers = [];
  let frame,
    sequence = 0;
  function clear() {
    cancelAnimationFrame(frame);
    history.length = embers.length = 0;
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  }
  function follow(animation, points, w, h, first) {
    if (!ctx) return;
    cancelAnimationFrame(frame);
    const ratio = Math.min(devicePixelRatio, 1.5);
    if (
      canvas.width !== Math.round(w * ratio) ||
      canvas.height !== Math.round(h * ratio)
    ) {
      clear();
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.lineCap = "round";
    }
    // On redirects keep the existing tail. Emit only along actual movement.
    function paint(now) {
      ctx.clearRect(0, 0, w, h);
      const t = animation.effect.getComputedTiming().progress;
      while (history.length && now - history[0].time > 150) history.shift();
      if (
        animation.playState === "running" &&
        t !== null &&
        (!first || t >= 0.47)
      ) {
        const point = sampleTrail(points, t);
        const prev = history.at(-1);
        const distance = prev
          ? Math.hypot(point.x - prev.x, point.y - prev.y)
          : 0;
        if (!prev || distance > 0.25) {
          history.push({ ...point, time: now });
          if (prev && distance > 1) {
            const count = Math.min(7, Math.ceil(distance / 4));
            for (let i = 0; i < count; i++) {
              const n = ++sequence,
                f = (i + 0.5) / count;
              embers.push({
                x: prev.x + (point.x - prev.x) * f,
                y: prev.y + (point.y - prev.y) * f,
                dx: Math.sin(n * 61) * 29,
                dy: -12 - 38 * ((n * 0.618) % 1),
                size: 0.65 + (1.2 * (n % 13)) / 13,
                color: n % 4 === 0 ? "#ffe1b4" : n % 3 ? "#ff612e" : "#ffb068",
                time: now,
                life: 180 + 150 * ((n * 0.37) % 1),
              });
            }
          }
        }
      }
      ctx.strokeStyle = "#fa4234";
      ctx.lineWidth = 2;
      for (let i = 1; i < history.length; i++) {
        const a = history[i - 1],
          b = history[i];
        ctx.globalAlpha = 0.86 * (1 - (now - a.time) / 150) ** 1.45;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (let i = embers.length - 1; i >= 0; i--) {
        const p = embers[i],
          age = (now - p.time) / p.life;
        if (age >= 1) {
          embers.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = (1 - age) ** 1.4;
        ctx.fillStyle = p.color;
        ctx.fillRect(
          p.x + p.dx * age,
          p.y + p.dy * age * age,
          p.size,
          p.size * 1.45,
        );
      }
      ctx.globalAlpha = 1;
      if (animation.playState === "running" || history.length || embers.length)
        frame = requestAnimationFrame(paint);
    }
    frame = requestAnimationFrame(paint);
  }
  return { follow, clear };
}

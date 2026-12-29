export function animateSword(canvas) {
  const ctx = canvas.getContext("2d"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const center = canvas.width / 2;
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(center + x, y, w, h);
  };
  const gripLength = 36,
    guardWidth = 42,
    bladeLength = 125,
    bladeWidth = 15;
  const guardY = 20 + gripLength;
  const bladeY = guardY + 6;
  const floor = bladeY + bladeLength;
  const height = canvas.height;
  let seed = 15;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = Array.from({ length: 54 }, () => [
    Math.floor((rnd() - 0.5) * 150),
    rnd() * floor,
    rnd() * 6,
  ]);
  const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  rect(-center, 0, canvas.width, height, "black");
  for (let y = 0; y < height; y++)
    for (let x = -center; x < center; x++) {
      const v =
        38 *
          Math.exp(-((x / (17 + y * 0.32)) ** 2)) *
          Math.sin((y / height) * Math.PI) +
        150 * Math.exp(-((x / 56) ** 2) - ((y - floor) / 2.4) ** 2) +
        45 * Math.exp(-((x / 85) ** 2) - ((y - floor) / 8) ** 2);
      const c =
        Math.floor(v / 44 + matrix[(y % 4) * 4 + ((x + center) % 4)] / 16) * 44;
      if (c) rect(x, y, 1, 1, "rgb(" + c + "," + c + "," + c + ")");
    }
  const bg = ctx.getImageData(0, 0, canvas.width, height);
  let flash = -10;
  const shine = () => {
    flash = performance.now() / 1000;
  };
  canvas.addEventListener("pointerenter", shine);
  function frame(t) {
    ctx.putImageData(bg, 0, 0);
    for (let [x, y, p] of dust) {
      const a = Math.sin(p + t * 1.3);
      if (a < 0) continue;
      const j = Math.floor((y + floor - ((t * 4) % floor)) % floor);
      ctx.globalAlpha = a * 0.8;
      rect(x, j, 1, 1, "white");
      if (a > 0.97 && p > 4) {
        rect(x - 1, j, 3, 1, "white");
        rect(x, j - 2, 1, 5, "white");
      }
    }
    ctx.globalAlpha = 1;
    for (let y = floor + 1; y < height - 2; y++) {
      ctx.globalAlpha = (height - 2 - y) / 95;
      rect(-2, y, 4, 1, "white");
    }
    ctx.globalAlpha = 1;
    rect(-3, 20, 6, gripLength, "#555");
    rect(-1, 20, 2, gripLength, "#aaa");
    for (let y = 21; y < guardY; y += 4) {
      rect(-3, y, 3, 2, "#222");
      rect(0, y - 1, 3, 2, "#333");
    }
    rect(-4, 14, 8, 6, "#888");
    rect(-3, 13, 6, 2, "white");
    rect(-3, 15, 3, 4, "#ccc");
    rect(2, 15, 2, 5, "#444");
    const light = (t - flash < 1 ? t - flash : t % 6) * (bladeLength + 20);
    for (let y = bladeY; y < floor; y++) {
      const remaining = floor - y;
      const half = Math.min(
        (bladeWidth - 1) / 2,
        remaining > 45 ? 7 : 6,
        Math.floor(remaining / 3),
      );
      rect(-half, y, half, 1, "#ccc");
      rect(0, y, half + 1, 1, "#777");
      rect(half, y, 1, 1, "#bbb");
      rect(-half, y, 1, 1, "white");
      if (remaining > 24) rect(-1, y, 3, 1, "#363636");
      for (let x = -half; x <= half; x++)
        if (Math.abs(y + x - bladeY + 10 - light) < 3)
          rect(x, y, 1, 1, "white");
    }
    const edge = guardWidth / 2;
    for (let i = 0; i < 6; i++) {
      const w = edge - 9 + i;
      rect(
        -w,
        guardY + i,
        2 * w,
        1,
        i === 0 ? "#a6c7e8" : i > 3 ? "#334f73" : "#719ac4",
      );
    }
    for (let i = 0; i < 4; i++) {
      const w = edge - 3 + i;
      rect(-w, bladeY + i, 6, 1, "#334f73");
      rect(w - 6, bladeY + i, 6, 1, "#334f73");
    }
  }

  let timer;
  function start() {
    clearInterval(timer);
    frame(0);
    if (!reduce.matches && !document.hidden)
      timer = setInterval(() => {
        if (canvas.getBoundingClientRect().bottom > 0)
          frame(performance.now() / 1000);
      }, 80);
  }
  start();
  reduce.addEventListener("change", start);
  document.addEventListener("visibilitychange", start);
  return () => {
    clearInterval(timer);
    reduce.removeEventListener("change", start);
    document.removeEventListener("visibilitychange", start);
    canvas.removeEventListener("pointerenter", shine);
  };
}

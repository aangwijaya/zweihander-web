// Normalized time over the four-second opening. The scroll camera owns a separate clock.
const clamp = (x) => Math.max(0, Math.min(1, x));
function ease(x, a = 0, b = 1) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}

export function reforgePhase(t) {
  return {
    blade: ease(t, 0.635, 0.775),
    shield: ease(t, 0.782, 0.915),
    network: ease(t, 0.754, 0.988),
  };
}
function trace(c, pts, start, end, color, width, alpha = 1) {
  if (end <= start || alpha <= 0) return;
  c.save();
  c.globalAlpha *= clamp(alpha);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineJoin = "round";
  c.lineCap = "round";
  let length = 0;
  c.beginPath();
  pts.forEach(([x, y], i) => {
    if (i) {
      length += Math.hypot(x - pts[i - 1][0], y - pts[i - 1][1]);
      c.lineTo(x, y);
    } else c.moveTo(x, y);
  });
  c.setLineDash([Math.max(0.001, (end - start) * length), length * 2]);
  c.lineDashOffset = -start * length;
  c.stroke();
  c.restore();
}
const impact = 0.34;
const lift = (t) =>
  -24 -
  4 * ease(t, 0.13, 0.225) +
  28 * clamp((t - 0.225) / (impact - 0.225)) ** 2;
const presence = (t) => ease(t, 0, 0.145) * (1 - ease(t, 0.435, 0.6));
function createSpirit(ink, brush, random) {
  const haze = Array.from({ length: 170 }, () => [
    random(),
    random(),
    random(),
    random(),
  ]);
  const head = new Path2D(
    "M0 -127 C-26 -122 -26 -101 -32 -83 Q-37 -71 -50 -68 L-24 -70 L0 -55 L24 -70 L50 -68 Q37 -71 32 -83 C26 -101 26 -122 0 -127Z",
  );
  const voidFace = new Path2D(
    "M0 -113 Q-18 -107 -20 -88 Q-17 -70 0 -58 Q17 -70 20 -88 Q18 -107 0 -113Z",
  );
  const sword = new Path2D(
    "M-2 -60L-4 -57L-2 -53V-10L-17 -10L-24 -3L-15 -6H-5L-4 86L0 108L4 86L5 -6H15L24 -3L17 -10H2V-53L4 -57L2 -60Z",
  );
  // Freeze the settled pose once, then erode its alpha from the cloak toward the sword.
  let veilImage, original;
  const embers = [];
  const starts = new Float32Array(ink.width * ink.height);
  function launch(x, y) {
    const outer = clamp(Math.abs(x) / 94);
    const hem = clamp((y + 125) / 165);
    const noise =
      0.011 * Math.sin(y * 0.24 + x * 0.17) +
      0.008 * Math.cos(y * 0.12 - x * 0.37);
    if (y > 0 && Math.abs(x) < 6)
      return 0.52 + 0.058 * (1 - y / 110) + noise * 0.35;
    return 0.53 - 0.099 * outer - 0.039 * hem + 0.029 * (1 - hem) + noise;
  }
  function captureVeil() {
    veilImage = brush.getImageData(0, 0, ink.width, ink.height);
    original = veilImage.data.slice();
    for (let i = 3; i < original.length; i += 4) {
      const a = original[i];
      if (a < 5) continue;
      const n = (i - 3) / 4,
        x = (n % 608) / 2 - 152,
        y = Math.floor(n / 608) / 2 - 152;
      const start = launch(x, y) + 0.024 * (random() - 0.5);
      starts[n] = start;
      if (random() < 0.038 + (0.048 * a) / 255)
        embers.push([x, y, start, random(), random(), a / 255]);
    }
  }
  function scatter(ctx, t) {
    for (const [x, y, start, r, q, strength] of embers) {
      const k = clamp((t - start + 0.019) / (0.112 + 0.105 * r));
      if (k === 0 || k === 1) continue;
      const curl = Math.sin(k * 5 + q * 6.28) * k;
      const side = x < 0 ? -1 : 1;
      const u = x + side * (k * (8 + 24 * r) + curl * (5 + 16 * q)) + 7 * k * k;
      const v = y - (10 + 57 * q) * k * k - 14 * r * k + 4 * curl;
      ctx.globalAlpha = clamp(
        (0.14 + Math.sqrt(strength)) *
          (0.52 + 0.48 * q) *
          ease(k, 0, 0.12) *
          (1 - ease(k, 0.22, 1)),
      );
      ctx.fillStyle = r > 0.8 ? "#f5fbff" : "#b6cedf";
      const size = 0.38 + 0.81 * r;
      ctx.fillRect(u, v, size, size * (1 + k * 0.9));
    }
  }
  function drawPose(t) {
    const d = lift(t),
      nod = d * 0.28;
    const c = brush;
    c.setTransform(2, 0, 0, 2, 304, 304);
    c.clearRect(-152, -152, 304, 304);
    c.lineCap = "round";
    c.lineJoin = "round";
    function stroke(p, a, w) {
      c.save();
      c.strokeStyle = "rgba(211,230,242," + a + ")";
      c.lineWidth = w;
      c.stroke(p);
      c.restore();
    }
    function shape(p, a) {
      c.save();
      c.fillStyle = "rgba(180,201,215," + a + ")";
      c.fill(p);
      c.restore();
    }
    const waveTime = Math.min(t, 0.385),
      shimmer = Math.sin(waveTime * 17);
    c.save();
    c.translate(0, nod);
    const edge = c.createLinearGradient(0, -127, 0, -57);
    edge.addColorStop(0, "#cee2f5");
    edge.addColorStop(0.47, "#51616f");
    edge.addColorStop(1, "#04080b");
    c.globalAlpha = 0.52;
    c.fillStyle = edge;
    c.fill(head);
    c.globalAlpha = 1;
    c.globalCompositeOperation = "destination-out";
    c.fill(voidFace);
    c.globalCompositeOperation = "source-over";
    for (const side of [1, -1]) {
      c.save();
      c.scale(side, 1);
      const outline = new Path2D(
        "M0 -127 C26 -122 26 -101 32 -83 Q35 -74 53 -68 C89 -61 82 -31 107 9",
      );
      stroke(outline, 0.74, 1.2);
      stroke(new Path2D("M0 -113 Q18 -107 20 -88 Q17 -70 0 -58"), 0.24, 0.77);
      stroke(new Path2D("M4 -122 Q25 -109 25 -86 Q26 -73 39 -69"), 0.32, 0.6);
      const mist = c.createLinearGradient(0, -79, 0, 56);
      mist.addColorStop(0, "#a9c1d8");
      mist.addColorStop(0.45, "#3c5366");
      mist.addColorStop(1, "#18212d00");
      c.fillStyle = mist;
      c.globalAlpha = 0.27;
      c.fill(
        new Path2D("M15 -78 Q71 -66 79 -50 L109 26 Q70 8 74 56L0 56V-54Z"),
      );
      c.globalAlpha = 1;
      for (let j = 0; j < 27; j++) {
        const u = j / 27,
          v = Math.sin(waveTime * 15 + j * 0.57 + side);
        c.beginPath();
        c.moveTo(20 + u * 14, -80 + 12 * u);
        c.bezierCurveTo(
          46 + u * 59,
          -69 + u * 10,
          44 + u * 55 + v * 6,
          -10,
          28 + 76 * u + v * 14,
          36 + 31 * Math.sin(j * 9 + side) + shimmer * 9,
        );
        c.lineWidth = 0.75 + (j % 4);
        c.strokeStyle = "#aacde50c";
        c.stroke();
      }
      c.restore();
    }
    c.restore();
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      const hand = (side === 1 ? -42 : -23) + d;
      const arm = new Path2D();
      arm.moveTo(82, -26 + nod);
      arm.quadraticCurveTo(80, 12, 50, hand + 30);
      arm.lineTo(10, hand + 8);
      arm.lineTo(12, hand - 8);
      arm.quadraticCurveTo(72, hand + 15, 76, -35 + nod);
      shape(arm, 0.22);
      stroke(arm, 0.32, 0.72);
      for (let j = 0; j < 3; j++) {
        const p = new Path2D();
        p.moveTo(79 - j * 2, -26 + nod);
        p.quadraticCurveTo(74, hand + 41 - j * 7, 14, hand + 5 - j * 5);
        stroke(p, 0.24, 0.55);
      }
      c.restore();
    }
    c.save();
    c.translate(0, d);
    shape(sword, 0.32);
    stroke(sword, 0.88, 0.72);
    stroke(new Path2D("M0 -4V82"), 0.55, 0.55);
    for (const side of [-1, 1]) {
      c.save();
      c.scale(side, 1);
      c.translate(0, side === 1 ? -42 : -23);
      const hand = new Path2D("M-10 -5L-4 -10L13 -8L18 0L11 9L-6 8L-11 4Z");
      c.globalCompositeOperation = "destination-out";
      c.fill(hand);
      c.globalCompositeOperation = "source-over";
      shape(hand, 0.26);
      stroke(hand, 0.58, 0.68);
      for (let j = 0; j < 3; j++)
        trace(
          c,
          [
            [-9, -4 + j * 4],
            [0, -5 + j * 4],
            [6, -3 + j * 4],
          ],
          0,
          1,
          "#afcad8",
          0.58,
          0.53,
        );
      c.restore();
    }
    c.restore();
  }
  return function spirit(ctx, t) {
    const alpha = ease(t, 0, 0.145) * (1 - ease(t, 0.57, 0.63));
    if (!veilImage) drawPose(t);
    if (t >= 0.385) {
      if (!veilImage) captureVeil();
      if (alpha > 0) {
        for (let n = 0; n < starts.length; n++) {
          const start = starts[n];
          if (!start || t < start - 0.015) continue;
          const i = n * 4 + 3;
          veilImage.data[i] =
            original[i] * (1 - ease(t, start - 0.015, start + 0.022));
        }
        brush.putImageData(veilImage, 0, 0);
      }
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    function layer(blur, opacity) {
      ctx.save();
      ctx.globalAlpha = clamp(alpha * opacity);
      if (blur) ctx.filter = "blur(" + blur + "px)";
      ctx.drawImage(ink, -152, -152, 304, 304);
      ctx.restore();
    }
    if (alpha > 0) {
      if ("filter" in ctx) {
        layer(10, 0.69);
        layer(3, 0.82);
        layer(0, 0.5);
      } else layer(0, 1);
    }
    if (t > 0.385) scatter(ctx, t);
    for (const [a, b, r, s] of haze) {
      const side = r < 0.5 ? 1 : -1,
        u = (b + t * 0.65) % 1;
      const x = side * (28 + a * 74 + 9 * Math.sin(t * 13 + s * 7)),
        y = 46 - u * 125 - 28 * (1 - a);
      ctx.globalAlpha = clamp(alpha * Math.sin(u * Math.PI) * s * 0.6);
      ctx.fillStyle = "#c7dcea";
      ctx.fillRect(x, y, 0.45 + s * 0.55, 0.85 + s * 1.5);
    }
    ctx.restore();
  };
}
let entered = false;
export function silverReforge({
  socket,
  steel,
  streams,
  branches,
  aperture,
  reduced,
  offset,
  done,
}) {
  if (entered) return;
  entered = true;
  if (reduced.matches) return;
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d");
  const ink = document.createElement("canvas");
  ink.width = ink.height = 608;
  const brush = ink.getContext("2d", { willReadFrequently: true });
  if (!c || !brush) return;
  const pi = Math.PI;
  let seed = 219;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sparks = Array.from({ length: 38 }, () => [random(), random() * 7]);
  // Reassemble the exact outline that will take over in the live map.
  const metal = new Path2D(
    [...steel.querySelectorAll("path")]
      .map((p) => p.getAttribute("d"))
      .join(" "),
  );
  const samples = [];
  for (let y = 1; y < 63; y += 0.65)
    for (let x = 23; x < 41; x += 0.6) {
      if (brush.isPointInPath(metal, x, y, "evenodd"))
        samples.push([x - 32, y - 32, random(), random(), random()]);
    }

  function strike(c, t, level) {
    const u = clamp((t - impact) / 0.215);
    if (u <= 0 || u >= 1) return;
    c.save();
    c.translate(0, 108);
    c.globalAlpha = (1 - u) ** 2;
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 45);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.22, "#adb7c2");
    g.addColorStop(1, "#adb7c200");
    c.save();
    c.scale(1.5, 0.14);
    c.fillStyle = g;
    c.fillRect(-46, -46, 92, 92);
    c.restore();
    for (let j = 0; j < 38; j++) {
      const [r, p] = sparks[j],
        v = 27 + 65 * r;
      const point = (k) => [
        (j % 2 ? 1 : -1) * v * k,
        Math.min(2, 55 * k * k - (17 + 7 * p) * k),
      ];
      trace(
        c,
        [point(Math.max(0, u - 0.055)), point(u)],
        0,
        1,
        "#ddd",
        0.75,
        level,
      );
    }
    c.restore();
  }
  const spirit = createSpirit(ink, brush, random);
  function paint(t) {
    c.clearRect(-152, -152, 304, 304);
    c.save();
    const { x, y } = offset();
    c.translate(x, y);
    spirit(c, t);
    c.save();
    c.globalAlpha = presence(t);
    trace(
      c,
      [
        [-56, 108],
        [56, 108],
      ],
      0,
      1,
      "#8193a4",
      0.5,
      0.43,
    );
    c.restore();
    strike(c, t, 1);

    if (t > 0.51 && t < 0.79) {
      for (const [x, y, r, s, q] of samples) {
        const out = ease(t, 0.51 + 0.055 * q, 0.64),
          back = ease(t, 0.605 + 0.035 * s, 0.705 + 0.07 * q);
        const dx = x * 2.48,
          dy = 26 + y * 2.62;
        const swing = out * (1 - back);
        const xx =
          dx * (1 - back) +
          x * back +
          Math.cos(r * 2 * pi) * swing * (15 + s * 47);
        const yy = dy * (1 - back) + y * back + (q - 0.52) * 88 * swing;
        c.globalAlpha = out * (1 - back) * (0.3 + 0.68 * r);
        c.fillStyle = "#d6dee7";
        c.fillRect(xx, yy, 0.55 + s * 0.75, 0.55 + s * 0.75);
      }
      c.globalAlpha = 1;
    }

    c.restore();
  }
  const resize = new ResizeObserver(([entry]) => {
    const side = Math.min(
      1600,
      Math.max(
        1,
        Math.round(entry.contentRect.width * Math.min(devicePixelRatio, 2)),
      ),
    );
    canvas.width = canvas.height = side;
    c.setTransform(side / 304, 0, 0, side / 304, side / 2, side / 2);
  });
  socket.append(canvas);
  resize.observe(socket);
  branches.setAttribute("clip-path", "url(#reforge-aperture)");
  let frame,
    elapsed = 0;
  const begin = performance.now();
  function render(now) {
    elapsed = clamp((now - begin) / 4000);
    if (elapsed >= 1) {
      finish();
      return;
    }
    if (elapsed < 0.79) paint(elapsed);
    else canvas.hidden = true;
    const phase = reforgePhase(elapsed);
    steel.style.opacity = phase.blade;
    for (const { side, len } of streams)
      side.style.strokeDashoffset = len * (1 - phase.shield);
    aperture.setAttribute("r", String(phase.network * 152));
    frame = requestAnimationFrame(render);
  }
  function finish(fading = false) {
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", finish);
    resize.disconnect();
    if (fading !== true) canvas.remove();
    branches.removeAttribute("clip-path");
    steel.style.removeProperty("opacity");
    for (const { side } of streams)
      side.style.removeProperty("stroke-dashoffset");
    done();
  }
  reduced.addEventListener("change", finish);
  render(begin);
  return (skip = false) => {
    if (skip && !reduced.matches && elapsed < 0.99) {
      // Crossfade only the artwork. Leave the camera, glint and shield coordinates untouched.
      const duration = 145;
      const fade = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration,
        fill: "forwards",
      });
      fade.onfinish = () => canvas.remove();
      for (const el of [
        steel.closest(".sword-depth"),
        branches.parentElement,
      ]) {
        el.animate(
          [{ opacity: reforgePhase(elapsed).shield }, { opacity: 1 }],
          { duration },
        );
      }
      finish(true);
    } else finish();
  };
}

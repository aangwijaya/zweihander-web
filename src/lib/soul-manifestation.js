const clamp = (x) => Math.max(0, Math.min(1, x));
function ease(x, a = 0, b = 1) {
  const k = clamp((x - a) / (b - a));
  return k * k * (3 - 2 * k);
}

// The tip extends nine units below the stone when seated.
const drop = (37 * 60) / 94;
const impact = 0.54 + 0.125 * Math.sqrt(1 - 9 / drop);
export function soulPhase(t) {
  return {
    lift: -drop * (1 - clamp((t - 0.54) / 0.125) ** 2),
    blade: ease(t, 0.4, 0.54),
    contact: ease(t, impact, impact + 0.065),
    guard: ease(t, 0.72, 0.91),
  };
}
let entered = false;
export function soulManifestation({
  socket,
  steel,
  ground,
  chips,
  reduced,
  offset,
  done,
}) {
  if (entered) return;
  entered = true;
  if (reduced.matches) return;
  const fracture = ground.querySelector(".fracture");
  const guard = steel.querySelector(".crossguard");
  const canvas = document.createElement("canvas"),
    c = canvas.getContext("2d");
  if (!c) return;
  const pi = Math.PI;
  let seed = 219;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sparks = Array.from({ length: 38 }, () => [random(), random() * 7]);
  // Sample the live silver silhouette once, before the canvas is scaled.
  const paths = [...steel.querySelectorAll(":scope > path")].map(
    (el) => new Path2D(el.getAttribute("d")),
  );
  const samples = [];
  for (let y = 0; y < 101; y += 0.54) {
    for (let x = 20; x < 44; x += 0.54) {
      if (!paths.some((path) => c.isPointInPath(path, x, y))) continue;
      const r = random(),
        q = random();
      samples.push({
        x: x - 32,
        y: y - 32,
        r,
        q,
        arrival: 0.16 + 0.32 * (1 - y / 101) + 0.075 * q,
      });
    }
  }

  function strike(c, t) {
    const u = clamp((t - impact) / 0.215);
    if (u <= 0 || u >= 1) return;
    c.save();
    c.translate(0, 60);
    c.scale(60 / 94, 60 / 94);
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
      c.strokeStyle = "#ddd";
      c.lineWidth = 0.75;
      c.beginPath();
      c.moveTo(...point(Math.max(0, u - 0.055)));
      c.lineTo(...point(u));
      c.stroke();
    }
    c.restore();
  }

  function paint(t, phase) {
    c.clearRect(-152, -152, 304, 304);
    c.save();
    const { x, y } = offset();
    c.translate(x, y);
    if (t < 0.56) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (const grain of samples) {
        const { x, y, r, q, arrival } = grain;
        const k = 1 - ease(t, 0.01 + 0.1 * r, arrival);
        const swirl = k * 6.4 + q * 2 * pi;
        const u = x + k * (22 + 76 * r) * Math.sin(swirl);
        const v =
          y +
          phase.lift +
          (60 - y - phase.lift) * k +
          Math.cos(swirl) * 20 * k -
          60 * q * Math.sin(k * pi);
        const size = 0.34 + 0.49 * q;
        c.globalAlpha =
          ease(t, 0, 0.1) *
          (0.38 + 0.62 * r) *
          (1 - k * 0.64) *
          (1 - phase.blade);
        c.fillStyle = q > 0.78 ? "#f6fbff" : "#afc9df";
        c.fillRect(u, v, size, size * (1.1 + k * 0.79));
      }
      c.restore();
    }
    strike(c, t);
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
  let frame,
    elapsed = 0;
  const begin = performance.now();
  function render(now) {
    elapsed = clamp((now - begin) / 2500);
    if (elapsed >= 1) {
      finish();
      return;
    }
    const phase = soulPhase(elapsed);
    if (elapsed < impact + 0.215) paint(elapsed, phase);
    else canvas.hidden = true;
    steel.style.opacity = phase.blade;
    steel.setAttribute("transform", `translate(0 ${phase.lift})`);
    guard.style.opacity = phase.guard;
    fracture.style.opacity = chips.style.opacity = String(phase.contact);
    frame = requestAnimationFrame(render);
  }
  function finish(fading = false) {
    cancelAnimationFrame(frame);
    reduced.removeEventListener("change", finish);
    resize.disconnect();
    if (fading !== true) canvas.remove();
    steel.style.removeProperty("opacity");
    guard.style.removeProperty("opacity");
    steel.removeAttribute("transform");
    fracture.style.removeProperty("opacity");
    chips.style.removeProperty("opacity");

    done();
  }
  reduced.addEventListener("change", finish);
  render(begin);
  return (skip = false) => {
    if (skip && !reduced.matches && elapsed < 0.99) {
      // Crossfade only the artwork. Leave the camera, glint and guard coordinates untouched.
      const duration = 145;
      const fade = canvas.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration,
        fill: "forwards",
      });
      fade.onfinish = () => canvas.remove();
      // Hand off to the scroll camera without fading the spotlight.
      const phase = soulPhase(elapsed);
      steel.parentElement.animate([{ opacity: phase.blade }, { opacity: 1 }], {
        duration,
      });
      steel.animate(
        [
          { transform: `translateY(${phase.lift}px)` },
          { transform: "translateY(0px)" },
        ],
        { duration },
      );
      guard.animate([{ opacity: phase.guard }, { opacity: 1 }], { duration });
      finish(true);
    } else finish();
  };
}

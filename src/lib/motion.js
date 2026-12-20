import { createAshTrail } from "./ash-trail.js";

// The first tour entry consumes the intro, including deep links. Keep these
// opacity animations out of the reversible camera and marker timeline.
let entered = false;
export function firstLight(main, section, reduced) {
  if (entered) return;
  entered = true;
  if (section !== 0 || reduced) return;
  for (const [selector, from] of [
    [".spotlight", 0.32],
    [".stone-light", 0.78],
  ]) {
    main
      .querySelector(selector)
      .animate([{ opacity: from }, { opacity: 1 }], {
        duration: 2100,
        easing: "ease-in-out",
      });
  }
}

export const tourDuration = { overview: 1580, section: 880, exposure: 1000 };

const smooth = (v) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

// The near panel passes the viewer quickly going in. Coming back, give
// it the same long deceleration as the sword instead of reversing the cut.
export function exitFrames(duration, returning = false) {
  const span = Math.min(
    returning ? 650 : 300,
    duration * (returning ? 0.52 : 0.32),
  );
  const frames = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const depth = returning ? t ** 3 : t * t;
    return {
      offset: (span * t) / duration,
      transform: "scale(" + (1 + depth * 0.72) + ")",
      opacity: 1 - smooth((depth - 0.04) / 0.58),
      visibility: "visible",
      zIndex: "9",
    };
  });
  // Keep the panel transparent for the rest of the camera movement.
  frames.push({ ...frames.at(-1), offset: 1, visibility: "hidden" });
  return frames;
}

function farFrames(duration, forward) {
  const span = Math.min(forward ? 680 : 400, duration * (forward ? 0.69 : 0.4));
  const frames = Array.from({ length: 49 }, (_, i) => {
    const t = i / 48;
    const depth = forward ? smooth(t ** 0.75) : t * t;
    return {
      offset: 1 - ((1 - t) * span) / duration,
      transform: "scale(" + (0.36 + 0.64 * depth) + ")",
      opacity: smooth((depth - 0.1) / 0.6),
      visibility: "visible",
      zIndex: "8",
    };
  });
  frames.unshift({ ...frames[0], offset: 0 });
  return frames;
}

// Carry the incoming velocity briefly, then settle at the requested value.
// A cubic stays monotone up to a starting slope of three times the
// average. Above that, a power curve brakes without crossing the target.
export function continueMotion(start, end, speed, ms, span) {
  const t = Math.min(1, ms / span);
  const distance = end - start;
  if (t === 1 || !distance) return end;
  const slope = (speed * span) / distance;
  if (slope > 3) return end - distance * (1 - t) ** slope;
  // When reversing direction, brake the old motion over a short interval.
  const carry = slope < 0 ? Math.max(0, 1 - ms / Math.min(span, 120)) : 1 - t;
  return start + distance * smooth(t) + speed * ms * carry ** 2;
}

// Read the slope of the current linear WAAPI segment in units per ms.
// No per-frame DOM reads or motion history are needed during playback.
function velocity(animation, read) {
  const timing = animation.effect.getComputedTiming();
  const keys = animation.effect.getKeyframes();
  const i = keys.findIndex((key) => key.computedOffset > timing.progress);
  if (i <= 0) return 0;
  const a = keys[i - 1],
    b = keys[i];
  const rate =
    animation.playbackRate * (timing.direction === "reverse" ? -1 : 1);
  return (
    (rate * (read(b) - read(a))) /
    ((b.computedOffset - a.computedOffset) * timing.duration)
  );
}

function panelContinuation(state, returning, forward, duration) {
  const span = returning ? duration * 0.75 : Math.min(240, duration * 0.31);
  const goal = returning ? 1 : state.scale * (forward ? 1.3 : 0.72);
  return Array.from({ length: 61 }, (_, i) => {
    const offset = i / 60;
    const ms = (forward ? offset : 1 - offset) * duration;
    const scale = continueMotion(state.scale, goal, state.zoomSpeed, ms, span);
    const opacity = continueMotion(
      state.opacity,
      returning ? 1 : 0,
      state.fadeSpeed,
      ms,
      span,
    );
    return {
      offset,
      transform: `scale(${scale})`,
      opacity: Math.max(0, Math.min(1, opacity)),
      visibility: "visible",
      zIndex: state.zIndex,
    };
  });
}

const emberHandoff = 0.47;

// Follow the bevel to the fuller, then meet the route at the stone.
export function emberPosition(t, side) {
  const d = 1 - smooth(t / 0.18);
  const bend = Math.max(0, (d - 0.65) / 0.35);
  return {
    x: 32 + side * (Math.min(1, d / 0.65) * 7.15 + 2.65 * bend),
    y: 26.5 + 2.9 * bend + 65.5 * smooth((t - 0.18) / 0.245),
  };
}

// Cover the entire bevel at rest. The remaining copper ends at the two sparks.
export function guardWidth(t) {
  return emberPosition(t, 1).x - 32 + 1.5 * (1 - smooth(t / 0.03));
}

// The gradient extends toward negative Y. Limit it to the distance travelled
// since leaving the guard, the stone, or the last reversal.
export function bladeTail(t, zoom, forward, start = forward ? 0 : 1) {
  const distance = emberPosition(t, 1).y - emberPosition(start, 1).y;
  const limit = 100 / zoom;
  return forward
    ? Math.min(limit, Math.max(0, distance))
    : Math.max(-limit, Math.min(0, distance));
}

// Heat spreads through the stone as the embers reach the floor.
export function fracturePhase(t) {
  return {
    spread: smooth((t - 0.395) / 0.098),
    opacity: smooth((t - 0.39) / 0.04) * (1 - smooth((t - 0.47) / 0.086)),
  };
}

// A redirected marker is already moving. Decelerate only at the new
// destination, including when WAAPI plays the keyframes in reverse.
export function markerPosition(
  t,
  from,
  to,
  redirected = false,
  forward = true,
) {
  const progress = redirected ? (forward ? t * (2 - t) : t * t) : smooth(t);
  return {
    x: from.x + (to.x - from.x) * progress,
    y: from.y + (to.y - from.y) * progress,
  };
}

// Follow the divider in the zooming panel's coordinate system. The same
// marker travels from the terminal, then along the line, in either direction.
export function dividerPosition(t, from, line, scale, redirected) {
  const join = 0.58;
  const sweep = smooth((t - join) / (1 - join));
  const x = line.left + (line.right - line.left) * sweep;
  const target = {
    x: line.cx + (x - line.cx) * scale,
    y: line.cy + (line.y - line.cy) * scale,
  };
  return markerPosition(Math.min(1, t / join), from, target, redirected);
}

function panelScale(animation) {
  const frames = animation.effect.getKeyframes().map((key) => ({
    time: key.computedOffset,
    scale: new DOMMatrix(key.transform).a,
  }));
  return (t) => {
    const i = frames.findIndex((key) => key.time >= t);
    if (i === 0) return frames[0].scale;
    const a = frames[i - 1],
      b = frames[i];
    return a.scale + ((b.scale - a.scale) * (t - a.time)) / (b.time - a.time);
  };
}

// The next gesture changes the destination even while the previous leg is
// playing. A direct link can span several sections, so reverse to its origin.
export function scrollTarget(active, delta, trip) {
  if (trip && Math.sign(trip.from - trip.to) === delta) return trip.from;
  return active + delta;
}

// The sword moves in local coordinates. The glint and its trail use screen coordinates.
export function createMotion(main, panels) {
  const q = (s) => main.querySelector(s);
  const trail = createAshTrail(q(".ash-trail"));
  const die = q(".die"),
    world = q(".world"),
    dot = q(".glint"),
    socket = q(".socket"),
    mark = q(".mark");
  function svgElement(parent, type, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", type);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    parent.append(el);
    return el;
  }

  // Batch the stone in a handful of paths so zooming never rebuilds individual grains.
  const chips = q(".chips");
  let seed = 219;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const grains = Array(16).fill("");
  const grit = q(".grit");
  for (let i = 0; i < 1250; i++) {
    const x = (random() - 0.5) * 270,
      y = (random() - 0.38) * 34;
    const r = random(),
      size = random();
    const alpha = (1 - (x / 138) ** 2 - (y / 19) ** 2) * (0.1 + 0.5 * size);
    if (alpha > 0) {
      const bucket = Math.floor((8 * alpha) / 0.6) + (r > 0.56 ? 8 : 0);
      grains[bucket] +=
        `M${x.toFixed(1)} ${y.toFixed(1)}h${(0.25 + size * size * 3).toFixed(1)}v${(0.27 + 0.52 * r).toFixed(1)}H${x.toFixed(1)}Z`;
    }
    if (i < 14)
      svgElement(chips, "path", {
        d: `M${r * 19 - 10} 1l1 ${-1 - 2 * size}L${r * 19 - 6} 1Z`,
        fill: i % 3 ? "#242b2e" : "#71797c",
      });
  }
  grains.forEach((d, i) =>
    svgElement(grit, "path", {
      d,
      fill: i < 8 ? "#030509" : "#d5e4ea",
      opacity: ((i % 8) + 0.5) * 0.075,
    }),
  );
  // Project each tapered cut and its heat trace from the same stone surface.
  const litCracks = q(".lit-cracks");
  let cracks = "";
  function split(x, z, angle, steps, width, branch = false) {
    const upper = [],
      lower = [],
      trace = [];
    let heading = angle;
    for (let j = 0; j <= steps; j++) {
      const scale = 1 / (1 - z / 900);
      const u = (x * scale).toFixed(1),
        v = z * scale * 0.22;
      const r = width * (1 - j / steps) * (0.45 + random());
      upper.push(u + " " + (v - r).toFixed(1));
      lower.push(u + " " + (v + r).toFixed(1));
      trace.push(u + " " + v.toFixed(1));
      if (!branch && j % 12 === 6)
        split(
          x,
          z,
          heading + (random() < 0.5 ? -1 : 1),
          Math.ceil((steps - j) * 0.46),
          r * 0.58,
          true,
        );
      if (j % 5 === 0) heading = angle + (random() - 0.5) * 1.1;
      const a = heading + (random() - 0.5) * 1.5;
      const step = 3 + random() * 7;
      x += Math.cos(a) * step;
      z += Math.sin(a) * step;
    }
    cracks += "M" + upper.concat(lower.reverse()).join("L") + "Z";
    if (!branch)
      svgElement(litCracks, "path", {
        d: "M" + trace.join("L"),
        pathLength: 1,
      });
  }
  for (const [angle, steps, width] of [
    [0.44, 43, 1.7],
    [2.86, 49, 2.1],
    [2.1, 24, 1.4],
    [-1.08, 29, 1.15],
    [-2.57, 36, 1.6],
    [1.14, 22, 1.2],
  ])
    split(0, 0, angle, steps, width);
  q(".cracks").setAttribute("d", cracks);

  const steel = q(".steel");
  const sparks = [-1, 1].map(() =>
    Array.from({ length: 19 }, () =>
      svgElement(q(".energy"), "circle", { r: 1, opacity: 0 }),
    ),
  );

  function geometry() {
    const w = main.clientWidth,
      h = main.clientHeight;
    const b = socket.getBoundingClientRect(),
      base = main.getBoundingClientRect();
    return {
      w,
      h,
      x: b.left - base.left + b.width / 2,
      y: b.top - base.top + b.height / 2,
      s: Math.min(b.width, b.height) / 304,
    };
  }
  function camera(x, y, k, cx = 32, cy = 32) {
    return (
      "translate(" +
      (x - k * cx) +
      "px," +
      (y - k * cy) +
      "px) scale(" +
      k +
      ")"
    );
  }

  let running = [];
  let trip;
  const swordDepth = q(".sword-depth");
  let previousX = 0,
    previousY = 0;
  function pan(x, y) {
    // Use the camera clock so reversing the zoom restores parallax smoothly.
    // The blade and sparks recenter together before the glint takes over.
    const progress = trip
      ? trip.first
        ? running[0].effect.getComputedTiming().progress
        : 1
      : panels[0].classList.contains("active")
        ? 0
        : 1;
    const weight = 1 - smooth(progress / 0.19);
    const dx = Math.round(x * weight * 100) / 100;
    const dy = Math.round(y * weight * 100) / 100;
    if (dx === previousX && dy === previousY) return;
    previousX = dx;
    previousY = dy;
    swordDepth.setAttribute("transform", `translate(${dx} ${dy})`);
  }
  function moving() {
    return !!trip && running[0].playState !== "finished";
  }
  function reversing(start, end) {
    return (
      moving() && !trip.redirected && trip.to === start && trip.from === end
    );
  }
  function target(active, delta) {
    return scrollTarget(active, delta, moving() ? trip : null);
  }
  function stop() {
    trip = undefined;
    for (const animation of running) {
      animation.onfinish = null;
      animation.cancel();
    }
    running = [];
  }
  function anchor(index) {
    if (index === 0) return null;
    const panel = panels[index];
    const el =
      panel.querySelector(
        "details[open] .area-dot, .screen .r, .track i, .finish-dot",
      ) ?? panel.querySelector(".area-dot, .status-dot");
    const rect = el.getBoundingClientRect();
    const base = main.getBoundingClientRect();
    return {
      el,
      x: rect.left - base.left + rect.width / 2,
      y: rect.top - base.top + rect.height / 2,
    };
  }
  // Read the rendered frame before cancelling any effects. The active
  // section in the URL may still be completely invisible at this point.
  function capture() {
    const glint = getComputedStyle(dot);
    const matrix = new DOMMatrix(glint.transform);
    const panelsInView = [];
    // Svelte has already marked the next section active, but it has not
    // been painted yet. Only sample panels from the previous animation.
    for (const [panel, animation] of trip.panels) {
      const style = getComputedStyle(panel);
      if (style.visibility === "visible" && Number(style.opacity) > 0.001)
        panelsInView.push({
          panel,
          scale: new DOMMatrix(style.transform).a,
          zoomSpeed: velocity(
            animation,
            (key) => new DOMMatrix(key.transform).a,
          ),
          fadeSpeed: velocity(animation, (key) => Number(key.opacity)),
          zIndex: style.zIndex,
          opacity: Number(style.opacity),
        });
    }
    return { panelsInView, point: { x: matrix.e, y: matrix.f } };
  }

  function align() {
    const { x, y, s } = geometry();
    world.style.transform = camera(x, y, s);
  }
  const observer = new ResizeObserver(align);
  observer.observe(main);
  panels[0].addEventListener("scroll", align);
  function transition(start, n) {
    die.style.opacity = n === 0 ? 1 : 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && reversing(start, n)) {
      // Keep the same keyframes and playhead, including the blade particles.
      [trip.from, trip.to] = [trip.to, trip.from];
      // reverse() at time zero would seek to the opposite endpoint.
      if (running[0].currentTime === 0 && running[0].playbackRate > 0) {
        stop();
        return;
      }
      trip.turnTail?.(n !== 0, running[0].effect.getComputedTiming().progress);
      for (const animation of running) animation.reverse();
      return;
    }
    // While the sparks are moving along the blade, keep the
    // original sword timeline. All destinations share that opening.
    const interrupted = !reduced && moving();
    const progress = interrupted
      ? running[0].effect.getComputedTiming().progress
      : 0;
    const onBlade = interrupted && trip.first && progress < emberHandoff;
    const bladeRate = onBlade ? Math.abs(running[0].playbackRate) : 1;
    const live = interrupted && !onBlade ? capture() : null;
    const origin = start;
    if (onBlade && n !== 0) start = 0;
    stop();
    if (!interrupted) trail.clear();
    // Measure once before animating either panel. The socket is inside
    // Overview, so its bounding box would otherwise include the reverse zoom.
    const { w, h, x, y, s } = geometry();
    world.style.transform = camera(x, y, s);
    if (start === n) firstLight(main, n, reduced);
    if (start === n || reduced) return;
    const forward = n > start;
    // Leaving an unfinished return to Overview after the blade has
    // dissolved starts from the moving dot, not from a second sword.
    const first = n === 0 || (start === 0 && !live);
    trip = {
      from: origin,
      to: n,
      first,
      redirected: interrupted,
      panels: new Map(),
    };
    const source = live?.point ?? anchor(start);
    const destination = anchor(n);
    const near = forward ? source : destination;
    const far = forward ? destination : source;
    // WAAPI plays this pair backwards on return. Keep Exposure visible
    // for the entire sweep, and retain the live position on interruptions.
    const divider =
      Math.min(start, n) === 2 && Math.max(start, n) === 3
        ? far.el?.closest(".track")
        : null;
    const line = divider && {
      left:
        divider.getBoundingClientRect().left -
        main.getBoundingClientRect().left +
        4.5,
      right: far.x,
      y: far.y,
      cx: w / 2,
      cy: h / 2,
    };
    const duration = first
        ? tourDuration.overview
        : line
          ? tourDuration.exposure
          : tourDuration.section,
      options = {
        duration,
        fill: "both",
        direction: forward ? "normal" : "reverse",
      };
    function animate(el, keys) {
      const a = el.animate(keys, options);
      if (panels.includes(el)) trip.panels.set(el, a);
      running.push(a);
      return a;
    }
    const rate = live ? 1.25 : bladeRate;
    const realDuration = duration / rate;
    const outgoing = exitFrames(duration, !forward);
    const incoming = farFrames(duration, forward || !!line);
    if (!live) {
      animate(panels[Math.min(start, n)], outgoing);
      animate(panels[Math.max(start, n)], incoming);
    } else {
      // Only fade what was actually on screen. Never flash an intermediate
      // panel just because it was the previous target.
      const arrival = forward ? incoming : outgoing;
      const returning = live.panelsInView.find(
        ({ panel }) => panel === panels[n],
      );
      if (!returning) animate(panels[n], arrival);
      for (const state of live.panelsInView) {
        const { panel } = state;
        animate(
          panel,
          panelContinuation(state, state === returning, forward, realDuration),
        );
        if (state === returning) continue;
        const pin = anchor(panels.indexOf(panel));
        if (pin) animate(pin.el, [{ opacity: 0 }, { opacity: 0 }]);
      }
    }
    const scaleAt = line && panelScale(trip.panels.get(panels[3]));
    const departure = near ?? { x: w / 2, y: h / 2 };
    // The static marker and travelling point trade places only when aligned.
    if (near?.el)
      animate(near.el, [
        { opacity: 1 },
        { offset: 0.02, opacity: 0 },
        { opacity: 0 },
      ]);
    if (far?.el)
      animate(far.el, [
        { opacity: 0 },
        { offset: 0.98, opacity: 0 },
        { opacity: 1 },
      ]);
    const cameraKeys = [],
      dots = [],
      positions = [];
    const baseZoom = Math.max(w, h) / 173;
    for (let i = 0; i <= 120; i++) {
      const t = i / 120,
        enter = first ? smooth(t / 0.365) : 1;
      const k = s > 0 ? s * ((baseZoom * 1.18) / s) ** enter : baseZoom * 1.18;
      const elapsed = first
        ? Math.max(0, (t - emberHandoff) / (1 - emberHandoff))
        : t;
      const point = line
        ? dividerPosition(t, departure, line, scaleAt(t), !!live)
        : markerPosition(elapsed, departure, far, !!live, forward);
      const u = x + (point.x - x) * enter,
        v = y + (point.y - y) * enter;
      // By the handoff the camera has centred the stone on the marker.
      if (first) {
        const py = 32 + (emberPosition(t, 1).y - 32) * enter;
        cameraKeys.push({
          t,
          k,
          offset: t,
          transform: camera(u, v, k, 32, py),
        });
      }
      const opacity = first ? smooth((t - 0.425) / 0.045) : 1;
      positions.push({ x: u, y: v, opacity });
      dots.push({ offset: t, opacity, transform: `translate(${u}px,${v}px)` });
    }
    if (first)
      animate(
        world,
        cameraKeys.map(({ offset, transform }) => ({ offset, transform })),
      );
    const marker = animate(dot, dots);
    if (!first) animate(mark, [{ opacity: 0 }, { opacity: 0 }]);
    if (first) {
      animate(
        litCracks,
        cameraKeys.map(({ t }) => {
          const { spread, opacity } = fracturePhase(t);
          return { offset: t, opacity, strokeDashoffset: String(1 - spread) };
        }),
      );
      animate(
        q("#guard-heat rect"),
        cameraKeys.map(({ t }) => ({
          offset: t,
          transform: `translateX(32px) scaleX(${guardWidth(t) / 11.3})`,
        })),
      );
      animate(steel, [
        { opacity: 1 },
        { offset: 0.35, opacity: 1 },
        { offset: 0.47, opacity: 0 },
        { opacity: 0 },
      ]);
      animate(mark, [
        { opacity: 1 },
        { offset: 0.41, opacity: 1 },
        { offset: 0.56, opacity: 0 },
        { opacity: 0 },
      ]);
      // A continuous gradient keeps the trail intact even when zoom separates the sparks.
      const tailFrames = (down, start) =>
        cameraKeys.map(({ t, k }) => {
          const { y } = emberPosition(t, 1);
          const length = bladeTail(t, k, down, start);
          return {
            offset: t,
            opacity:
              smooth((t - 0.18) / 0.024) * (1 - smooth((t - 0.395) / 0.075)),
            transform: `translate(32px,${y}px) scale(${0.55 + 1.9 / k},${length})`,
          };
        });
      const tail = animate(q(".blade-trace"), tailFrames(forward));
      trip.turnTail = (down, start) =>
        tail.effect.setKeyframes(tailFrames(down, start));
      animate(
        q(".ember-halo"),
        cameraKeys.map(({ t, k }) => ({
          offset: t,
          opacity:
            smooth((t - 0.155) / 0.025) * (1 - smooth((t - 0.425) / 0.045)),
          transform: `translate(32px,${emberPosition(t, 1).y}px) scale(${16 / k})`,
        })),
      );
      for (const [i, stream] of sparks.entries()) {
        stream.forEach((el, j) => {
          const lead = j / (stream.length - 1);
          animate(
            el,
            cameraKeys.map(({ t, k }) => {
              const { x, y } = emberPosition(
                t - (1 - lead) * (0.016 + 0.076 * smooth((t - 0.18) / 0.09)),
                i ? 1 : -1,
              );
              const merge = smooth((t - 0.165) / 0.035);
              const fade =
                smooth(t / 0.048) * (1 - smooth((t - 0.425) / 0.045));
              const alpha = i && j === stream.length - 1 ? 1 : 1 - merge;
              const radius = (1.25 + lead * 0.95 + merge * 1.4) / k;
              return {
                offset: t,
                opacity: alpha * fade * lead ** 2,
                fill:
                  lead > 0.96 && t < 0.38
                    ? "#ffae79"
                    : lead > 0.75 && t < 0.4
                      ? "#ff4832"
                      : "#e4002b",
                transform: `translate(${x}px,${y}px) scale(${radius})`,
              };
            }),
          );
        });
      }
    }
    animate(die, [{ opacity: 1 }, { opacity: 1 }]);

    if (interrupted) {
      for (const animation of running) {
        if (onBlade)
          animation.currentTime =
            (forward ? progress : 1 - progress) * duration;
        animation.playbackRate = rate;
      }
    }
    trail.follow(marker, positions, w, h, first);
    const master = running[0];
    master.onfinish = () => {
      if (master === running[0] && master.playState === "finished") stop();
    };
  }
  return {
    pan,
    transition,
    moving,
    reversing,
    target,
    destroy() {
      trail.clear();
      stop();
      observer.disconnect();
      panels[0].removeEventListener("scroll", align);
    },
  };
}

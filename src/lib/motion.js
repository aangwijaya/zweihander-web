import { silverReforge } from "./silver-reforge.js";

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

const shieldMerge = 0.47;

// The parent camera already zooms toward the sword. Add depth only to
// the seal and finish fading before the shield hands off to the marker.
export function sealPhase(t) {
  const turn = smooth(t / 0.38);
  return {
    angle: 68 * turn,
    scale: 1.65 ** turn,
    opacity: 1 - smooth((t - 0.12) / 0.26),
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

// All map coordinates are local to the sword. The camera follows the same path as the point.
export function createMotion(main, panels) {
  const q = (s) => main.querySelector(s),
    all = (s) => [...main.querySelectorAll(s)];
  const die = q(".die"),
    world = q(".world"),
    route = q(".route"),
    dot = q(".glint"),
    rails = q(".rails"),
    socket = q(".socket"),
    mark = q(".mark");
  function svgElement(parent, type, attrs) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", type);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, val);
    parent.append(el);
    return el;
  }

  const nodes = [],
    branches = q(".branches"),
    seal = q(".seal");
  const part = (g, d, stroke = "#777", fill = "none", w = 1) =>
    svgElement(g, "path", {
      d,
      stroke,
      fill,
      "stroke-width": w,
      "stroke-linejoin": "round",
    });
  const pin = (g, x, y, r = 3, c = "#aaa") =>
    svgElement(g, "circle", { cx: x, cy: y, r, fill: "#000", stroke: c });

  // Each half of the mandorla is an elliptical arc. Rotate the entire
  // construction by 180 degrees for the opposite half, including hit points.
  function lens(width, height, sign) {
    const rx = (width * 1.2) / (1.2 - Math.sqrt(0.44));
    return `M0 ${sign * height}A${rx} ${height * 1.2} 0 0 ${sign < 0 ? 1 : 0} ${width} 0`;
  }
  function arc(r, degrees) {
    const angle = (degrees * Math.PI) / 180;
    const x = r * Math.cos(angle),
      y = r * Math.sin(angle);
    return { x, y, d: `M${x} ${-y}A${r} ${r} 0 0 1 ${x} ${y}` };
  }
  for (const side of [1, -1]) {
    const half = svgElement(seal, "g", { transform: `scale(${side})` });
    const outer = arc(116, 66);
    const lines = svgElement(half, "g", {});
    const highlights = svgElement(half, "g", {});
    const pins = svgElement(half, "g", {});
    const draw = (d, color = "#848990") => part(lines, d, color, "none", 0.87);
    function junction(x, y, r, d, target) {
      const circle = pin(pins, x, y, r, "#b4bac1");
      const line = d ? part(highlights, d) : undefined;
      line?.setAttribute("class", "node-route");
      line?.setAttribute("pathLength", "1");
      const arrival =
        target ??
        svgElement(pins, "circle", { class: "arrival", cx: x, cy: y, r });
      nodes.push({ x: x * side, y: y * side, circle, line, arrival });
      return { circle, arrival };
    }
    function pulse(d, { circle: receiver }, delay) {
      const signal = part(lines, d, "#eee", "none", 0.95);
      signal.setAttribute("class", "signal");
      signal.setAttribute("pathLength", "100");
      receiver.setAttribute("class", "receiver");
      signal.style.animationDelay = receiver.style.animationDelay = delay + "s";
    }
    draw(outer.d, "#666b70");
    draw(arc(121, 31).d, "#404449");
    draw("M0 127V72", "#70767e");
    draw("M116 0H48");
    const middle = junction(48, 0, 1.8);
    const inner = middle.arrival;
    junction(116, 0, 3.2, "M116 0H48", inner);
    const shoulder = junction(64, 0, 2.6, "M64 0H48", inner);
    const corner = svgElement(pins, "circle", {
      class: "arrival",
      cx: 64,
      cy: 0,
      r: 2.6,
    });
    const end = junction(0, 72, 1.8);
    junction(0, 99, 2.1, "M0 99V72", end.arrival);
    junction(0, 127, 3.5, lens(64, 127, 1), corner);
    for (const sign of [-1, 1]) {
      draw(lens(64, 127, sign));
      draw(lens(48, 99, sign), "#555a61");
      const y = outer.y * sign;
      const link = `M${outer.x} ${y}Q85 ${y * 0.59} 64 0`;
      draw(link);
      junction(outer.x, y, 1.9, link, corner);
    }
    const delay = side > 0 ? 0 : -2.6;
    pulse("M48 0H116", middle, delay);
    pulse("M0 72V99", end, delay - 5.2);
    pulse(
      `M64 0Q85 ${outer.y * 0.59} ${outer.x} ${outer.y}`,
      shoulder,
      delay - 10.4,
    );
  }

  const shield = all(".shield path"),
    steel = q(".mark>g:last-child"),
    energy = q(".energy");
  const streams = shield.map((side) => {
    const len = side.getTotalLength();
    side.style.strokeDasharray = len + " " + len;
    const sparks = [];
    for (let j = 0; j < 19; j++) {
      const bead = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "circle",
      );
      bead.setAttribute("r", "1");
      bead.setAttribute("opacity", "0");
      bead.setAttribute("fill", "#e4002b");
      energy.append(bead);
      sparks.push(bead);
    }
    // Avoid querying SVG geometry thousands of times on the first wheel event.
    const points = Array.from({ length: 257 }, (_, i) =>
      side.getPointAtLength((len * i) / 256),
    );
    return { side, len, sparks, points };
  });

  // Each horizontal endpoint marks a tour section.
  const length = route.getTotalLength(),
    stops = [0];
  const probe = svgElement(rails, "path", { visibility: "hidden" });
  const segments = route.getAttribute("d").split(/(?<=H120|H230|H335)/);
  for (let i = 0; i < 4; i++) {
    probe.setAttribute("d", segments.slice(0, i + 1).join(""));
    stops.push(probe.getTotalLength() / length);
    const { x, y } = route.getPointAtLength(stops.at(-1) * length);
    const g = svgElement(rails, "g", {
      transform: "translate(" + x + " " + y + ")",
    });
    part(g, "M0 0l-38 38h-40M0 0l26 26v35M0 0v-52", "#676767");
    for (const [a, b] of [
      [-78, 38],
      [26, 61],
      [0, -52],
      [0, 0],
    ])
      pin(g, a, b, 3);
  }
  probe.remove();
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
  let intro;
  let lit;
  function highlight(next) {
    if (lit === next) return;
    lit?.line?.classList.remove("lit");
    lit?.circle.classList.remove("lit");
    lit?.arrival.classList.remove("lit", "direct");
    lit = next;
    lit?.line?.classList.add("lit");
    lit?.circle.classList.add("lit");
    lit?.arrival.classList.add("lit");
    if (lit && !lit.line) lit.arrival.classList.add("direct");
  }
  const clearHighlight = () => highlight();
  function approach(event) {
    if (intro || trip || !panels[0].classList.contains("active")) return;
    if (event.pointerType !== "mouse") return clearHighlight();
    // One shared transform includes both the responsive scale and parallax.
    const matrix = seal.getScreenCTM();
    const scale = matrix && Math.hypot(matrix.a, matrix.b);
    if (!scale) return clearHighlight();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    );
    let nearest;
    let distance = (lit ? 28 : 22) / scale;
    for (const node of nodes) {
      const d = Math.hypot(node.x - point.x, node.y - point.y);
      if (d < distance && (node === lit || d * scale < 22)) {
        nearest = node;
        distance = d;
      }
    }
    highlight(nearest);
  }
  window.addEventListener("pointermove", approach, { passive: true });
  window.addEventListener("blur", clearHighlight);
  document.documentElement.addEventListener("pointerleave", clearHighlight);
  const swordDepth = q(".sword-depth"),
    networkDepth = q(".network-depth");
  let previousX = 0,
    previousY = 0;
  function pan(x, y) {
    // Use the camera clock so reversing the zoom restores parallax smoothly.
    // The shield and sparks recenter together before the glint takes over.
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
    networkDepth.setAttribute(
      "transform",
      `translate(${dx * 0.48} ${dy * 0.48})`,
    );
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
    const cameraMatrix = new DOMMatrix(getComputedStyle(world).transform);
    return {
      panelsInView,
      cameraMatrix,
      speedX: velocity(trip.camera, (key) => new DOMMatrix(key.transform).e),
      speedY: velocity(trip.camera, (key) => new DOMMatrix(key.transform).f),
      speedZoom: velocity(trip.camera, (key) => new DOMMatrix(key.transform).a),
      speedTravel: velocity(
        trip.trail,
        (key) => -parseFloat(key.strokeDashoffset) / length,
      ),
      point: { x: matrix.e, y: matrix.f },
      travel: 1 - parseFloat(getComputedStyle(route).strokeDashoffset) / length,
      mapOpacity: Number(getComputedStyle(q(".scenery")).opacity),
      routeOpacity: Number(getComputedStyle(route).opacity),
      railsOpacity: Number(getComputedStyle(rails).opacity),
    };
  }

  function align() {
    clearHighlight();
    const { x, y, s } = geometry();
    world.style.transform = camera(x, y, s);
  }
  const observer = new ResizeObserver(align);
  observer.observe(main);
  panels[0].addEventListener("scroll", align);
  function transition(start, n) {
    intro?.(true);
    clearHighlight();
    die.style.opacity = n === 0 ? 1 : 0;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced && reversing(start, n)) {
      // Keep the same keyframes and playhead, including the shield particles.
      [trip.from, trip.to] = [trip.to, trip.from];
      // reverse() at time zero would seek to the opposite endpoint.
      if (running[0].currentTime === 0 && running[0].playbackRate > 0) {
        stop();
        return;
      }
      for (const animation of running) animation.reverse();
      return;
    }
    // While the two sides of the shield are still merging, keep the
    // original sword timeline. All destinations share that opening.
    const interrupted = !reduced && moving();
    const progress = interrupted
      ? running[0].effect.getComputedTiming().progress
      : 0;
    const onShield = interrupted && trip.first && progress < shieldMerge;
    const shieldRate = onShield ? Math.abs(running[0].playbackRate) : 1;
    const live = interrupted && !onShield ? capture() : null;
    const origin = start;
    if (onShield && n !== 0) start = 0;
    stop();
    // Measure once before animating either panel. The socket is inside
    // Overview, so its bounding box would otherwise include the reverse zoom.
    const { w, h, x, y, s } = geometry();
    world.style.transform = camera(x, y, s);
    if (start === n && n === 0) {
      intro = silverReforge({
        socket,
        steel,
        streams,
        branches,
        aperture: q("#reforge-aperture circle"),
        reduced: matchMedia("(prefers-reduced-motion: reduce)"),
        offset: () => ({ x: previousX, y: previousY }),
        done: () => {
          intro = undefined;
        },
      });
    }
    if (start === n || reduced) return;
    const forward = n > start;
    // Leaving an unfinished return to Overview after the shield has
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
    const rate = live ? 1.25 : shieldRate;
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
    const sourceTravel = live?.travel ?? stops[start];
    const minTravel = forward ? sourceTravel : stops[n];
    const maxTravel = forward ? stops[n] : sourceTravel;
    const frames = [],
      dots = [],
      strokes = [];
    // Retarget the camera without replaying the initial zoom. Finish the
    // approach to the sword before its original shield sequence takes over.
    const baseZoom = Math.max(w, h) / 173;
    const travelMs = realDuration * (first ? 1 - shieldMerge : 1);
    const cameraKeys = [];

    for (let i = 0; i <= 120; i++) {
      const t = i / 120,
        enter = first ? smooth(t / 0.365) : 1;
      const r = smooth((t - (first ? 0.485 : 0)) / (first ? 0.25 : 0.58));
      const ms = (forward ? t : 1 - t) * realDuration;
      const travel = live
        ? continueMotion(
            sourceTravel,
            stops[n],
            live.speedTravel,
            ms,
            travelMs * 0.92,
          )
        : minTravel + r * (maxTravel - minTravel);
      const p = route.getPointAtLength(travel * length);
      const dive = smooth((t - (first ? 0.655 : 0.44)) / 0.24);
      // Interpolate zoom in log space so the same change in perceived
      // size takes the same time at both ends of the path.
      const target = baseZoom * (1.18 + r * 0.07 + dive * 3);
      const zoom = s > 0 ? s * (target / s) ** enter : target;
      const blend = live ? smooth((forward ? t : 1 - t) / 0.32) : 1;
      const k =
        live && (!first || t >= shieldMerge)
          ? Math.exp(
              continueMotion(
                Math.log(live.cameraMatrix.a),
                Math.log(baseZoom * (forward ? 4.25 : 1.18)),
                live.speedZoom / live.cameraMatrix.a,
                ms,
                travelMs * 0.89,
              ),
            )
          : zoom;
      const elapsed = first
        ? Math.max(0, (t - shieldMerge) / (1 - shieldMerge))
        : t;
      const point = line
        ? dividerPosition(t, departure, line, scaleAt(t), !!live)
        : markerPosition(elapsed, departure, far, !!live, forward);
      const u = x + (point.x - x) * enter,
        v = y + (point.y - y) * enter;
      const px = 32 + (p.x - 32) * enter,
        py =
          32 +
          (p.y - 32) * enter -
          (first ? enter * 31 * (1 - smooth((t - 0.27) / 0.21)) : 0);
      cameraKeys.push({ t, ms, k, left: u - px * k, top: v - py * k });
      dots.push({
        offset: t,
        opacity: first ? smooth((t - 0.425) / 0.045) : 1,
        transform: `translate(${u + k * (p.x - px)}px,${v + k * (p.y - py)}px)`,
      });
      strokes.push({
        offset: t,
        strokeDashoffset: String((1 - travel) * length),
        strokeWidth: String(1.25 / k),
        opacity:
          (first ? smooth((t - 0.475) / 0.035) : 1) * blend +
          (live?.routeOpacity ?? 0) * (1 - blend),
      });
    }

    route.style.strokeDasharray = length + " " + length;
    // Match the rendered translation and its velocity for the first
    // frames, even when the new destination lies on another branch.
    const [a, b] = forward
      ? cameraKeys
      : [cameraKeys.at(-1), cameraKeys.at(-2)];
    for (const key of cameraKeys) {
      let { left, top } = key;
      if (live && key.ms < 110) {
        const weight = (1 - key.ms / 110) ** 2;
        const dx = (b.left - a.left) / b.ms;
        const dy = (b.top - a.top) / b.ms;
        left +=
          weight * (live.cameraMatrix.e - a.left + (live.speedX - dx) * key.ms);
        top +=
          weight * (live.cameraMatrix.f - a.top + (live.speedY - dy) * key.ms);
      }
      frames.push({ offset: key.t, transform: camera(left, top, key.k, 0, 0) });
    }
    trip.camera = animate(world, frames);
    animate(dot, dots);
    trip.trail = animate(route, strokes);
    // Share the camera playhead on reversal, keeping idle rotation on the inner group.
    animate(
      q(".seal-zoom"),
      first
        ? cameraKeys.map(({ t }) => {
            const { angle, scale, opacity } = sealPhase(t);
            return {
              offset: t,
              transform: `rotate(${angle}deg) scale(${scale})`,
              opacity,
            };
          })
        : [{ opacity: 0 }, { opacity: 0 }],
    );
    animate(mark, [{ opacity: first ? 1 : 0 }, { opacity: first ? 1 : 0 }]);
    if (first) {
      // The moving gradient follows the original shield strokes, then merges at the blade tip.
      const palette = ["#640015", "#ac0021", "#e4002b", "#ff5265", "#ffb7bc"];
      animate(steel, [
        { opacity: 1 },
        { offset: 0.26, opacity: 1 },
        { offset: 0.38, opacity: 0.14 },
        { offset: 0.45, opacity: 0 },
        { opacity: 0 },
      ]);
      for (const { side, len, sparks, points } of streams) {
        const at = (v) => {
          const index = v * (points.length - 1);
          const a = points[Math.floor(index)],
            b = points[Math.ceil(index)];
          const f = index % 1;
          return [a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f];
        };
        const sideKeys = [],
          beads = sparks.map(() => []);
        for (let f = 0; f <= 100; f++) {
          const t = f / 100;
          const progress = smooth((t - 0.075) / 0.212),
            gather = smooth((t - 0.28) / 0.116);
          const erase = smooth((t - 0.1) / 0.226);
          sideKeys.push({
            offset: t,
            strokeDashoffset: String(-1 * len * erase),
            stroke: `rgb(${228 - 138 * erase},0,${43 - 26 * erase})`,
            opacity: 1 - smooth((t - 0.3) / 0.026),
          });
          for (let j = 0; j < sparks.length; j++) {
            const lead = j / 18;
            const a = Math.max(0, progress - (1 - lead) * 0.36 * (1 - gather));
            let [bx, by] = at(a);
            {
              bx += (32 - bx) * smooth((t - 0.31) / 0.125);
              by += (70 - by) * smooth((t - 0.29) / 0.16);
            }
            const mix = smooth((t - 0.275) / 0.15);
            const radius =
              (0.73 + 0.62 * lead) * (1 - mix) +
              (0.6 + 0.3 * Math.sin(mix * Math.PI)) * mix;
            const fade =
              smooth((t - 0.07) / 0.048) * (1 - smooth((t - 0.425) / 0.045));
            const intensity = Math.max(
              0,
              Math.min(4, Math.round(lead * 4 * (1 - mix) + 2 * mix)),
            );
            beads[j].push({
              offset: t,
              opacity: fade * (0.28 + 0.72 * lead),
              fill: palette[intensity],
              transform:
                "translate(" + bx + "px," + by + "px) scale(" + radius + ")",
            });
          }
        }
        animate(side, sideKeys);
        sparks.forEach((el, i) => animate(el, beads[i]));
      }
    }
    animate(rails, [
      { opacity: forward && live ? live.railsOpacity : first ? 0 : 1 },
      { offset: 0.435, opacity: first ? 0 : 1 },
      { offset: 0.555, opacity: 1 },
      { opacity: !forward && live ? live.railsOpacity : 1 },
    ]);
    // On the way back the far panel recedes sooner. Bring the map into
    // view as that panel fades, without leaving a black frame between them.
    const mapFade =
      forward || line
        ? first
          ? [0.675, 0.77]
          : [0.49, 0.65]
        : first
          ? [0.81, 0.94]
          : [0.68, 0.89];
    animate(die, [{ opacity: 1 }, { opacity: 1 }]);
    animate(q(".scenery"), [
      { opacity: forward && live ? live.mapOpacity : first ? 1 : 0 },
      { offset: forward ? 0.21 : 0.31, opacity: 1 },
      { offset: mapFade[0], opacity: 1 },
      { offset: mapFade[1], opacity: !forward && live ? live.mapOpacity : 0 },
      { opacity: !forward && live ? live.mapOpacity : 0 },
    ]);

    if (interrupted) {
      for (const animation of running) {
        if (onShield)
          animation.currentTime =
            (forward ? progress : 1 - progress) * duration;
        animation.playbackRate = rate;
      }
    }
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
      intro?.();
      window.removeEventListener("pointermove", approach);
      window.removeEventListener("blur", clearHighlight);
      document.documentElement.removeEventListener(
        "pointerleave",
        clearHighlight,
      );
      stop();
      observer.disconnect();
      panels[0].removeEventListener("scroll", align);
    },
  };
}

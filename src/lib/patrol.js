export function createPatrol(canvas, bridge) {
  const ctx = canvas.getContext("2d"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const palette = getComputedStyle(canvas);
  const accent = palette.getPropertyValue("--steel").trim();
  const light = palette.getPropertyValue("--steel-light").trim();
  const shadow = palette.getPropertyValue("--steel-shadow").trim();
  const center = canvas.width / 2;
  const rect = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(center + x, y, w, h);
  };
  const floor = 151;
  const height = canvas.height;
  let seed = 15;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dust = Array.from({ length: 54 }, () => [
    Math.floor((rnd() - 0.5) * 740),
    rnd() * floor,
    rnd() * 6,
  ]);
  const matrix = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  rect(-center, 0, canvas.width, height, "black");
  const gray = (v) => "rgb(" + v + "," + v + "," + v + ")";
  for (let x = -425; x < 425; x++) {
    const d = Math.abs(x);
    const ridge =
      95 +
      15 * Math.sin(x * 0.023) +
      10 * Math.sin(x * 0.063) +
      3 * Math.sin(x * 0.16) -
      d * 0.1;
    const shade = Math.min(1, (425 - d) / 65);
    for (let y = 0; y < 151; y++) {
      let c = Math.min(102, y * 0.92);
      const moon = Math.hypot(x, y - 69);
      if (moon < 56) c = 211 + rnd() * 15;
      if (y > ridge + rnd() * 3) c = 45 + (y - ridge) * 0.64;
      if (y > 122 - d * 0.09 + Math.sin(x * 0.034) * 15 + rnd() * 3) c = 25;
      if (y > 138 - d * 0.08 + Math.cos(x * 0.064) * 7 + rnd() * 6) c = 11;
      c =
        Math.floor(
          (c * shade) / 26 + matrix[(y % 4) * 4 + ((x + 428) % 4)] / 16,
        ) * 26;
      if (c) rect(x, y, 1, 1, gray(c));
    }
  }
  for (let side of [-1, 1]) {
    for (let j = 0; j < 7; j++) {
      const x = side * (154 + j * 12),
        y = Math.floor(45 + rnd() * 35),
        w = 10;
      rect(x, y, w, 72, "#171717");
      for (let k = 0; k < w; k++) {
        const h = Math.floor((5 - Math.abs(k - 5)) * 3.6);
        rect(x + k, y - h, 1, h, "#171717");
      }
      for (let k = 0; k < 4; k++) rect(x + 3, y + 5 + 9 * k, 1, 3, "#aaa");
    }
    for (let j = 0; j < 95; j++) {
      const x = side * Math.floor(71 + rnd() * 355),
        y = 151,
        h = Math.floor(7 + Math.abs(x) * 0.13 + rnd() * 42);
      for (let k = 0; k < h; k++) {
        const w = Math.floor(((k % 13) + k * 0.6) * 0.21);
        rect(x - w, y - h + k, 2 * w + 1, 1, j < 45 ? "#111" : "#030303");
      }
    }
  }
  for (let x = -425; x < 425; x++) {
    const y = 151 + Math.floor(rnd() * 2);
    rect(x, y, 1, 1, gray(Math.floor(rnd() * 140 + 80)));
    for (let k = 0; k < 6; k++)
      rect(x, y + 2 + k * 3, 1, 3, gray(Math.floor(rnd() * (6 - k) * 9)));
    if (Math.abs(x) > 104 && rnd() < 0.4)
      rect(x, 145 + Math.floor(rnd() * 7), 1, 6, "#222");
  }
  for (let x = -425; x < 425; x += 62) {
    for (let k = 0; k < 60; k++) {
      const y = Math.floor(187 - Math.sqrt(900 - (k - 30) ** 2));
      rect(x + k, y, 1, 44, "black");
      rect(x + k, y - 1, 1, 1, "#555");
    }
  }
  for (let j = 0; j < 4; j++) {
    let x = 51 + j * 12,
      y = 43 - j * 4;
    rect(x, y, 2, 1, "#111");
    rect(x + 2, y + 1, 2, 1, "#111");
    rect(x + 4, y, 2, 1, "#111");
  }
  const bg = ctx.getImageData(0, 0, canvas.width, height);

  let pos = 0,
    direction = 1,
    target = 0,
    origin = 0,
    since = 0,
    duration = 0;
  let state = "rest",
    lastPose = [14, -23, Math.PI / 2],
    startPose = lastPose;
  const now = () => performance.now() / 1000;
  const limit = () =>
    Math.max(0, (center * bridge.clientWidth) / canvas.clientWidth / 2 - 40);
  const clamp = (x) => Math.max(-limit(), Math.min(x, limit()));
  let queued = null;
  function step(button) {
    const tab = button.getBoundingClientRect();
    const scene = canvas.getBoundingClientRect();
    move(
      ((tab.left + tab.width / 2 - scene.left) / scene.width - 0.5) * center,
      true,
    );
  }
  function move(x, fromStep = false) {
    if (state === "slash") {
      queued = { x, fromStep };
      return;
    }
    queued = null;
    target = clamp(x);
    origin = pos;
    const distance = Math.abs(target - pos);
    if (distance < 1 && !fromStep) {
      state = "rest";
      return;
    }
    if (distance >= 1) direction = Math.sign(target - pos);
    duration = distance < 1 ? 0.6 : Math.min(2.6, Math.max(0.4, distance / 68));
    since = now();
    state = "walk";
    if (reduce.matches) {
      pos = target;
      state = "rest";
    }
    frame(since);
  }
  bridge.onclick = (e) => {
    const r = canvas.getBoundingClientRect();
    move(
      e.detail
        ? ((e.clientX - r.left) / r.width - 0.5) * center
        : pos >= 0
          ? -limit() * 0.65
          : limit() * 0.65,
    );
  };
  bridge.onkeydown = (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
    e.preventDefault();
    move(e.key === "Home" ? 0 : target + (e.key === "ArrowLeft" ? -32 : 32));
  };
  function strike() {
    if (reduce.matches || state === "slash") return;
    startPose = lastPose;
    target = pos;
    state = "slash";
    since = now();
    frame(since);
  }
  function reset() {
    queued = null;
    pos = target = clamp(pos);
    state = "rest";
    frame(now());
  }
  addEventListener("resize", reset);
  reduce.addEventListener("change", reset);
  function frame(t) {
    if (reduce.matches) t = 0;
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
    const age = t - since;
    const travelTime = age - 0.32;
    if (state === "walk") {
      pos =
        origin +
        (target - origin) * Math.min(1, Math.max(0, travelTime / duration));
      if (travelTime >= duration + 0.34) state = "rest";
    }
    if (state === "slash" && age >= 1.28) {
      state = "rest";
      if (queued) {
        move(queued.x, queued.fromStep);
        return;
      }
    }
    const walking =
      state === "walk" && travelTime >= 0 && travelTime < duration;
    const dragging = walking;
    const phase =
      travelTime *
      Math.min(
        16,
        Math.max(9, (Math.abs(target - origin) / duration) * 0.16 || 10),
      );
    const stride = walking ? Math.sin(phase) : 0;
    const lift = walking ? Math.round(Math.abs(stride) * 1.4) : 0;
    const rest = [14, -23, Math.PI / 2];
    const trail = [-7, -13, Math.PI - Math.asin((13 + lift) / 23)];
    const raised = [4, -26, 1.97];
    const windup = [6, -31, -2.32],
      follow = [16, -17, 0.61];
    function blend(a, b, f) {
      f = Math.min(1, Math.max(0, f));
      f = f * f * (3 - 2 * f);
      return a.map((v, i) => v + (b[i] - v) * f);
    }
    let pose = rest,
      slash = -1,
      land = -1;
    if (state === "walk") {
      const f =
        travelTime < 0 ? age / 0.32 : 1 - (travelTime - duration) / 0.34;
      pose =
        f < 0.5 ? blend(rest, raised, f * 2) : blend(raised, trail, 2 * f - 1);
      const x = Math.round(2 * target);
      const y = 141 + Math.round(Math.sin(t * 7) * 2);
      for (let n = 0; n < 4; n++)
        rect(x - 4 + n, y + n, 9 - 2 * n, 1, light);
      rect(x - 4, 151, 9, 1, light);
    } else if (state === "slash") {
      if (age < 0.41) pose = blend(startPose, windup, age / 0.41);
      else if (age < 0.69) {
        slash = (age - 0.41) / 0.24;
        pose = blend(windup, follow, slash);
      } else if (age < 0.98)
        pose = blend(follow, [14, -29, Math.PI / 2], (age - 0.69) / 0.29);
      else {
        land = age - 0.98;
        pose = blend([14, -29, Math.PI / 2], rest, land / 0.15);
      }
    }
    const grounded = state === "rest";
    let [gx, gy, angle] = pose;
    gy = Math.min(gy, lift - 23 * Math.sin(angle));
    lastPose = [gx, gy, angle];
    const ink = "#090909",
      mid = "#777",
      white = "#f8f8f8",
      steel = "#c9c9c9",
      dark = "#333";
    ctx.save();
    ctx.translate(center + Math.round(pos) * 2, 152);
    ctx.scale(direction * 2, 2);
    function box(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    }
    function line(x, y, u, v, w, c) {
      const len = Math.max(Math.abs(u - x), Math.abs(v - y), 1);
      for (let j = 0; j <= len; j++)
        box(
          x + ((u - x) * j) / len - w / 2,
          y + ((v - y) * j) / len - w / 2,
          w,
          w,
          c,
        );
    }
    box(-14, -1, 29, 2, ink);
    for (const side of [-1, 1]) {
      const foot = walking ? side * stride * 6 : side * 4;
      const h = walking ? Math.max(0, side * Math.cos(phase)) * 3 : 0;
      const knee = side * 2 + foot * 0.45 + h;
      const shade = side === 1 ? steel : mid;
      line(side * 2, -16 - lift, knee, -9 - h, 6, ink);
      line(knee, -9 - h, foot, -3 - h, 5, ink);
      line(knee, -9 - h, foot, -4 - h, 3, shade);
      box(knee - 2, -11 - h, 4, 3, dark);
      box(knee, -11 - h, 2, 2, shade);
      box(foot - 2, -4 - h, 5, 4, ink);
      box(foot + 1, -3 - h, 4, 3, ink);
      box(foot - 1, -3 - h, 4, 1, shade);
    }
    ctx.translate(0, -lift);
    // A cloth mantle trails behind the pauldrons.
    for (let n = 0; n < 26; n++) {
      let y = -28 + Math.round(n * 0.5 + Math.sin(n * 0.32 - t * 4) * n * 0.13);
      let h = Math.max(
        2,
        Math.floor(6 + n * 0.28 - (n > 18 ? (n - 18) * 1.2 : 0)),
      );
      if (n > 21 && n % 3 === 1) h -= 3;
      box(-4 - n, y, h > 0 ? 1 : 0, h, ink);
      box(-4 - n, y, 1, Math.max(1, h - 2), shadow);
      box(-4 - n, y, 1, Math.max(1, Math.floor(h * 0.48)), accent);
    }

    box(-6, -27, 12, 13, ink);
    box(-5, -26, 10, 7, mid);
    box(1, -25, 5, 5, white);
    for (let j = 0; j < 3; j++) {
      box(-5, -21 + 2 * j, 10, 1, mid);
      box(2, -21 + 2 * j, 3, 1, steel);
    }
    box(-6, -16, 13, 2, ink);
    box(0, -16, 3, 2, steel);
    box(-6, -14, 12, 2, dark);
    box(-7, -13, 6, 2, mid);
    // Closed helm, narrow sight slit, vents and a swept plume.
    box(-6, -38, 13, 10, ink);
    box(-4, -40, 9, 2, ink);
    box(-2, -41, 5, 1, ink);
    box(-5, -37, 11, 7, mid);
    box(-3, -39, 7, 3, steel);
    box(-1, -40, 4, 2, white);
    box(0, -38, 5, 9, steel);
    box(3, -38, 2, 8, white);
    box(-1, -36, 9, 3, ink);
    box(4, -35, 3, 1, "#fff");
    box(0, -33, 8, 4, ink);
    box(1, -33, 6, 4, steel);
    box(6, -33, 1, 4, white);
    for (let j = 2; j <= 5; j += 2) box(j, -32, 1, 2, dark);
    box(-4, -35, 2, 2, ink);
    box(-4, -35, 1, 1, white);
    box(-6, -29, 13, 3, shadow);
    box(-5, -29, 12, 2, accent);
    for (let j = 0; j < 15; j++) {
      let y =
        -42 -
        Math.sin(j * 0.29) * 3 +
        j * 0.28 +
        Math.sin(t * 4 - j * 0.3) * j * 0.09;
      box(-1 - j, y, 1, j < 11 ? 3 : 2, accent);
    }
    function point(a, b = 0) {
      return [
        gx + a * Math.cos(angle) - b * Math.sin(angle),
        gy + a * Math.sin(angle) + b * Math.cos(angle),
      ];
    }
    function bar(a, b, c, d, w, color) {
      line(...point(a, b), ...point(c, d), w, color);
    }
    function sword() {
      bar(-12, 0, 0, 0, 3, ink);
      bar(-11, 0, 0, 0, 1, mid);
      bar(-12, 0, -12, 0, 4, ink);
      bar(-12, 0, -12, 0, 2, steel);
      bar(1, 0, 18, 0, 6, ink);
      bar(19, 0, 20, 0, 4, ink);
      bar(21, 0, 23, 0, 2, ink);
      bar(1, 0, 18, 0, 4, mid);
      bar(1, -1, 19, -1, 2, white);
      bar(2, 0, 20, 0, 1, dark);
      bar(19, 0, 21, 0, 2, steel);
      bar(21, 0, 23, 0, 1, white);
      bar(0, -7, 0, 7, 3, ink);
      bar(0, -7, 0, 7, 1, white);
      for (const a of [-1, 1]) bar(0, 7 * a, 2, 8 * a, 2, mid);
      bar(0, 0, 0, 0, 3, accent);
    }
    function arm(side, hand) {
      const [x, y] = hand,
        sx = side * 5,
        sy = -24;
      const length = Math.hypot(x - sx, y - sy);
      const bend = Math.sqrt(Math.max(0, 7.5 ** 2 - length ** 2 / 4));
      const ex = (sx + x) / 2 + (dragging ? side * bend : -2),
        ey = (sy + y) / 2 + (dragging ? 1 : bend);
      line(sx, sy, ex, ey, 6, ink);
      line(ex, ey, x, y, 6, ink);
      line(sx, sy, ex, ey, 3, mid);
      line(ex, ey, x, y, 4, dark);
      line(ex, ey - 1, x, y - 1, 2, side > 0 ? mid : steel);
      box(ex - 2, ey - 2, 4, 4, mid);
      box(ex - 2, ey - 2, 4, 1, steel);
    }
    function glove([x, y]) {
      box(x - 3, y - 3, 6, 6, ink);
      box(x - 2, y - 2, 4, 4, mid);
      box(x - 2, y - 2, 4, 1, white);
      box(x + 1, y - 1, 1, 2, steel);
    }

    const lead = point(-3),
      rear = point(grounded ? -7 : -10);
    const far = lead;
    arm(1, far);

    sword();

    const near = rear;
    arm(-1, near);
    box(-9, -25, 9, 5, ink);
    box(-7, -27, 6, 3, ink);
    box(-8, -24, 7, 3, mid);
    box(-6, -26, 5, 3, steel);
    box(-6, -26, 4, 1, white);
    glove(lead);
    glove(near);
    if (slash >= 0 && slash < 1.1) {
      for (let k = 0; k < 32; k++) {
        const a = angle - k * 0.043;
        box(
          gx + 24 * Math.cos(a),
          gy + 24 * Math.sin(a),
          1,
          2,
          k < 12 ? white : k < 23 ? steel : accent,
        );
      }
    }
    if (dragging || (land > 0.18 && land < 0.66)) {
      const [x, y] = point(23);
      for (let j = 0; j < 8; j++) {
        const f = dragging ? (t * 3 + j * 0.31) % 1 : (land - 0.18) / 0.48;
        box(
          x + (dragging ? -1 : j % 2 ? 1 : -1) * f * (4 + j),
          y - Math.sin(f * Math.PI) * (2 + (j % 5)),
          1,
          1,
          j % 2 ? accent : white,
        );
      }
    }
    ctx.restore();
  }
  frame(now());
  let timer;
  const observer = new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.isIntersecting)
      timer = setInterval(() => {
        if (!reduce.matches && !document.hidden) frame(now());
      }, 40);
  });
  observer.observe(canvas);
  return {
    step,
    strike,
    destroy() {
      clearInterval(timer);
      observer.disconnect();
      bridge.onclick = null;
      bridge.onkeydown = null;
      removeEventListener("resize", reset);
      reduce.removeEventListener("change", reset);
    },
  };
}

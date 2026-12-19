import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { reforgePhase } from "./src/lib/silver-reforge.js";

test("Silver Reforge lights the shield only after the small sword has formed", () => {
  assert.deepEqual(reforgePhase(0.34), { blade: 0, shield: 0, network: 0 });
  assert.deepEqual(reforgePhase(1), { blade: 1, shield: 1, network: 1 });
  for (let i = 0; i <= 1000; i++) {
    const { blade, shield } = reforgePhase(i / 1000);
    if (shield > 0) assert.equal(blade, 1);
  }
});
import {
  continueMotion,
  dividerPosition,
  exitFrames,
  markerPosition,
  sealPhase,
  tourDuration,
  scrollTarget,
} from "./src/lib/motion.js";

test("seal expands as one piece and clears before the marker handoff", () => {
  let previous = sealPhase(0);
  assert.deepEqual(previous, { angle: 0, scale: 1, opacity: 1 });
  for (let i = 1; i <= 120; i++) {
    const current = sealPhase(i / 120);
    assert.ok(
      current.angle >= previous.angle && current.scale >= previous.scale,
    );
    assert.ok(current.opacity <= previous.opacity);
    previous = current;
  }
  assert.ok(sealPhase(0.19).angle > 0 && sealPhase(0.19).scale > 1);
  assert.equal(sealPhase(0.425).opacity, 0);
});

const files = readdirSync("build");
const read = (name) => readFileSync("build/" + name, "utf8");
const html = files.filter((x) => x.endsWith(".html"));
const source = (name) => readFileSync("src/" + name, "utf8");

test("the deployment contains only the four public routes", () => {
  assert.deepEqual(html.sort(), [
    "docs-id.html",
    "docs.html",
    "id.html",
    "index.html",
  ]);
  assert.match(read("_headers"), /frame-ancestors 'none'/);
  assert.doesNotMatch(
    source("lib/terminal.js"),
    /\b(fetch|WebSocket|XMLHttpRequest|sendBeacon)\b/,
  );
});
for (const name of html) {
  const page = read(name);
  test(name + " has a restrictive CSP and resolves internal links", () => {
    assert.match(page, /script-src 'self'/);
    assert.match(page, /connect-src 'self'/);
    assert.doesNotMatch(page, /unsafe-inline|<iframe|\son\w+=|\sstyle=/i);
    for (const [, code] of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = createHash("sha256").update(code).digest("base64");
      assert.ok(page.includes("'sha256-" + hash + "'"));
    }
    for (const [, attr, target] of page.matchAll(/(src|href)="([^"]+)"/g)) {
      if (target.startsWith("https://")) {
        assert.equal(attr, "href");
        assert.ok(
          [
            "https://github.com/aangwijaya/zweihander/releases",
            "https://aangwijaya.github.io/zweihander/",
          ].includes(target),
        );
        continue;
      }
      const url = new URL(target, "http://localhost/" + name);
      assert.equal(url.origin, "http://localhost");
      let file = url.pathname.slice(1) || "index.html";
      if (!file.includes(".")) file += ".html";
      const dest = read(file);
      if (url.hash)
        assert.ok(dest.includes('id="' + url.hash.slice(1) + '"'), target);
    }
  });
}
test("both locales share the same sections and label Web as planned", () => {
  for (const [file, lang, planned] of [
    ["index.html", "en", "Planned"],
    ["id.html", "id", "Direncanakan"],
  ]) {
    const home = read(file).replace(/<!--[\s\S]*?-->/g, "");
    assert.ok(home.includes('<html lang="' + lang + '">'));
    assert.ok(home.includes("Web <small>" + planned + "</small>"));
    assert.deepEqual(
      [...home.matchAll(/<section id="(.*?)"/g)].map((m) => m[1]),
      ["overview", "areas", "demo", "exposure", "start"],
    );
    const doc = read(lang === "en" ? "docs.html" : "docs-id.html");
    for (const cmd of ["zwei code .", "zwei coding-agents", "zwei host"])
      assert.ok(doc.includes("<code>" + cmd + "</code>"));
  }
});
test("reduced motion bypasses the camera and shield animations", () => {
  assert.match(source("lib/motion.js"), /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(source("app.css"), /animation:\s*trace/);
});

test("redirected zoom preserves position and speed, then eases to rest", () => {
  for (const [start, end, speed] of [
    [8, 32, 0.02],
    [32, 8, -0.02],
    [28, 30, 0.04],
    [0.03, 0, -0.0009],
    [0.72, 1, 0.001],
  ]) {
    const at = (ms) => continueMotion(start, end, speed, ms, 600);
    assert.equal(at(0), start);
    assert.ok(Math.abs((at(0.001) - start) / 0.001 - speed) < 1e-6);
    assert.ok(Math.abs(at(600) - at(599.999)) < 1e-8);
    assert.equal(at(700), end);
    for (let ms = 1; ms <= 600; ms++) {
      assert.ok((at(ms) - at(ms - 1)) * speed >= 0);
    }
  }
});

test("the terminal marker meets the left end and tracks the zooming divider", () => {
  const line = { left: 800, right: 1200, y: 450, cx: 700, cy: 400 };
  const pointer = { x: 350, y: 280 };
  for (const redirected of [true, false]) {
    const at = (t, zoom) => dividerPosition(t, pointer, line, zoom, redirected);
    assert.deepEqual(at(0, 0.36), pointer);
    assert.deepEqual(at(0.58, 0.8), { x: 780, y: 440 });
    assert.ok(Math.abs(at(0.79, 0.95).x - 985) < 1e-6);
    assert.equal(at(0.79, 0.95).y, 447.5);
    assert.deepEqual(at(1, 1), { x: 1200, y: 450 });
  }
});

test("Exposure sweeps right to left before returning to the selected row", () => {
  const line = { left: 800, right: 1200, y: 450, cx: 700, cy: 400 };
  const pointer = { x: 320, y: 620 };
  const at = (elapsed) => dividerPosition(1 - elapsed, pointer, line, 1, false);
  assert.deepEqual(at(0), { x: 1200, y: 450 });
  assert.deepEqual(at(0.21), { x: 1000, y: 450 });
  assert.deepEqual(at(0.42), { x: 800, y: 450 });
  assert.ok(at(0.7).x < line.left && at(0.7).y > line.y);
  assert.deepEqual(at(1), pointer);
});

test("scroll can continue before landing, or reverse a direct jump", () => {
  assert.equal(scrollTarget(1, 1, { from: 0, to: 1 }), 2);
  assert.equal(scrollTarget(2, 1, { from: 1, to: 2 }), 3);
  assert.equal(scrollTarget(3, -1, { from: 4, to: 3 }), 2);
  assert.equal(scrollTarget(3, -1, { from: 0, to: 3 }), 0);
});
test("redirects head straight to the anchor even on the same side of the screen", () => {
  const from = { x: 900, y: 260 },
    to = { x: 1120, y: 170 };
  for (const forward of [true, false]) {
    const at = (t) =>
      forward
        ? markerPosition(t, from, to, true, true)
        : markerPosition(1 - t, to, from, true, false);
    assert.deepEqual(at(0), from);
    assert.deepEqual(at(1), to);
    assert.ok(at(0.1).x > from.x + 22);
    for (let i = 1; i <= 120; i++) {
      const a = at((i - 1) / 120),
        b = at(i / 120);
      assert.ok(b.x > a.x && b.y < a.y);
      assert.ok(Math.abs((b.x - from.x) * 90 + (b.y - from.y) * 220) < 1e-8);
    }
  }
  assert.deepEqual(markerPosition(0.5, from, to), { x: 1010, y: 215 });
});

test("the outgoing panel stays invisible until the camera stops", () => {
  for (const duration of Object.values(tourDuration)) {
    const frames = exitFrames(duration);
    const end = frames.at(-1);
    assert.equal(end.offset, 1);
    assert.equal(end.visibility, "hidden");
    const faded = frames.findIndex((frame) => frame.opacity === 0);
    assert.ok(faded > 0 && faded < frames.length - 1);
    assert.ok(frames.slice(faded).every((frame) => frame.opacity === 0));
  }
});

test("the near panel settles gently at its unscaled position on return", () => {
  for (const duration of Object.values(tourDuration)) {
    const frames = exitFrames(duration, true).reverse();
    const sizes = frames.map((frame) => Number(frame.transform.slice(6, -1)));
    assert.equal(sizes.at(-1), 1);
    assert.equal(frames.at(-1).opacity, 1);
    assert.ok(sizes.at(-2) - 1 < 0.0001);
    assert.ok(sizes.every((size, i) => !i || size <= sizes[i - 1]));
    assert.ok(
      frames.every((frame, i) => !i || frame.opacity >= frames[i - 1].opacity),
    );
  }
});

test("button hover underlines exclude the terminal grid", () => {
  const css = source("app.css");
  assert.ok(css.includes("button:enabled:not(.screen):hover"));
  assert.doesNotMatch(css, /button(:enabled)?:hover/);
});

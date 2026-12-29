import { sampleFindings, totals, samplePath } from "./src/lib/sample.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { localTag } from "./product-version.mjs";
import product from "./src/lib/product.json" with { type: "json" };
import { createHash } from "node:crypto";
import {
  firstLight,
  guardWidth,
  bladeTail,
  continueMotion,
  dividerPosition,
  exitFrames,
  emberPosition,
  markerPosition,
  fracturePhase,
  tourDuration,
  scrollTarget,
} from "./src/lib/motion.js";

test("First Light only animates lighting on the first visit", async () => {
  const calls = [];
  const main = {
    querySelector: (selector) => ({
      animate: (frames, options) => calls.push([selector, frames, options]),
    }),
  };
  firstLight(main, 0, false);
  firstLight(main, 0, false);
  assert.deepEqual(
    calls.map(([selector]) => selector),
    [".spotlight", ".stone-light"],
  );
  for (const [, frames, options] of calls) {
    assert.deepEqual(frames.map(Object.keys), [["opacity"], ["opacity"]]);
    assert.ok(frames[0].opacity > 0 && frames[0].opacity < 1);
    assert.equal(frames[1].opacity, 1);
    assert.equal(options.duration, 2100);
  }
  for (const [section, reduced] of [
    [1, false],
    [0, true],
  ]) {
    const fresh = await import("./src/lib/motion.js?entry=" + section);
    fresh.firstLight(main, section, reduced);
    fresh.firstLight(main, 0, false);
  }
  assert.equal(calls.length, 2);
});

test("copper retreats to the spark positions, leaving silver on the descent", () => {
  assert.ok(Math.abs(guardWidth(0) - 11.3) < 1e-6);
  for (let i = 30; i <= 470; i++) {
    const t = i / 1000;
    assert.equal(guardWidth(t), emberPosition(t, 1).x - 32);
    if (t >= 0.18) assert.equal(guardWidth(t), 0);
  }
});
test("blade tail trails the point and regrows after a mid-blade reversal", () => {
  for (const zoom of [1, 4, 12]) {
    for (let i = 180; i <= 425; i++) {
      const t = i / 1000,
        y = emberPosition(t, 1).y;
      const down = bladeTail(t, zoom, true),
        up = bladeTail(t, zoom, false);
      assert.ok(down >= 0 && y - down >= 26.5 && down <= 100 / zoom);
      assert.ok(up <= 0 && y - up <= 92 && -up <= 100 / zoom);
    }
    assert.equal(bladeTail(0.3, zoom, false, 0.3), 0);
    assert.ok(bladeTail(0.29, zoom, false, 0.3) < 0);
    assert.ok(bladeTail(0.31, zoom, true, 0.3) > 0);
  }
});

test("embers meet at the guard and reach the route before the handoff", () => {
  assert.deepEqual(emberPosition(0.18, -1), { x: 32, y: 26.5 });
  assert.deepEqual(emberPosition(0.425, 1), { x: 32, y: 92 });
  for (let i = 0; i <= 470; i++) {
    const left = emberPosition(i / 1000, -1),
      right = emberPosition(i / 1000, 1);
    assert.equal(left.x + right.x, 64);
    assert.equal(left.y, right.y);
    if (i >= 180) assert.equal(left.x, 32);
  }
});

import { sampleTrail } from "./src/lib/ash-trail.js";

test("stone lights at impact and cools after the glint takes over", () => {
  assert.equal(fracturePhase(0.38).opacity, 0);
  assert.equal(fracturePhase(0.47).opacity, 1);
  assert.equal(fracturePhase(0.51).spread, 1);
  assert.equal(fracturePhase(0.56).opacity, 0);
});
test("ash tracks the glint at both endpoints, on reversal and after a redirect", () => {
  const keys = [
    { x: 100, y: 90, opacity: 1 },
    { x: 120, y: 110, opacity: 1 },
    { x: 300, y: 110, opacity: 1 },
  ];
  assert.deepEqual(sampleTrail(keys, 0), keys[0]);
  assert.deepEqual(sampleTrail(keys, 1), keys[2]);
  const live = sampleTrail(keys, 0.75);
  assert.deepEqual(live, { x: 210, y: 110, opacity: 1 });
  assert.deepEqual(sampleTrail(keys.toReversed(), 0.25), live);
  assert.deepEqual(sampleTrail([live, keys[0]], 0), live);
});

const files = readdirSync("build");
const productRelease =
  "https://github.com/aangwijaya/zweihander/releases/tag/" + product.tag;
test(
  "product tag matches the TUI when the sibling checkout is present",
  {
    skip: !existsSync("../zweihander/Cargo.toml"),
  },
  () => {
    assert.equal(
      product.tag,
      localTag(),
      "Check the product release and run pnpm sync:product",
    );
  },
);
const read = (name) => readFileSync("build/" + name, "utf8");
const publicOrigin = "https://zweihander.wijayasakti.dev";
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
  test(name + " prerenders a localized share card", () => {
    const path = name === "index.html" ? "/" : "/" + name.slice(0, -5);
    const lang = path.endsWith("id") ? "id" : "en";
    const image = "share/zweihander-steel-v2-" + lang + ".jpg";
    const head = page.split("</head>")[0];
    assert.ok(!head.includes("workers.dev"));
    const meta = Object.fromEntries(
      Array.from(
        head.matchAll(/<meta (?:property|name)="([^"]+)" content="([^"]+)"/g),
        ([, key, value]) => [key, value],
      ),
    );
    assert.ok(
      head.includes('rel="canonical" href="' + publicOrigin + path + '"'),
    );
    assert.equal(meta["og:url"], publicOrigin + path);
    assert.equal(meta["og:locale"], lang === "en" ? "en_US" : "id_ID");
    assert.equal(meta["og:image"], publicOrigin + "/" + image);
    assert.equal(meta["og:image:secure_url"], meta["og:image"]);
    assert.equal(meta["og:image:type"], "image/jpeg");
    assert.equal(meta["og:image:width"], "1200");
    assert.equal(meta["og:image:height"], "630");
    assert.equal(meta["twitter:card"], "summary_large_image");
    assert.equal(meta["og:description"], meta.description);
    assert.ok(head.includes("<title>" + meta["og:title"] + "</title>"));
    for (const key of ["title", "description", "image", "image:alt"]) {
      assert.ok(meta["og:" + key]);
      assert.equal(meta["twitter:" + key], meta["og:" + key]);
    }
    const bytes = readFileSync("build/" + image);
    assert.equal(bytes.readUInt16BE(0), 0xffd8);
    assert.ok(bytes.length < 300_000);
  });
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
          target ===
            publicOrigin +
              (name === "index.html" ? "/" : "/" + name.slice(0, -5)) ||
            [
              productRelease,
              "https://github.com/aangwijaya/zweihander/releases/download/" +
                product.tag +
                "/zwei-" +
                product.tag +
                "-x86_64-pc-windows-msvc.zip",
              ...["x86_64", "aarch64"].map(
                (arch) =>
                  `https://github.com/aangwijaya/zweihander/releases/download/${product.tag}/zwei-${product.tag}-${arch}-unknown-linux-musl.tar.gz`,
              ),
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
test("all four pages display and install the same product release", () => {
  assert.match(product.tag, /^v\d+\.\d+\.\d+$/);
  for (const file of html) {
    const page = read(file).replace(/<!--[\s\S]*?-->/g, "");
    assert.ok(page.includes(`href="${productRelease}"`), file);
    assert.ok(page.includes(`Zweihander ${product.tag}`), file);
    assert.ok(page.includes("install.sh"), file);
    assert.doesNotMatch(page, /aangwijaya\.github\.io\/zweihander/);
    if (file.startsWith("docs"))
      assert.ok(page.includes(`--tag ${product.tag} zwei-tui`), file);
  }
});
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
      ["overview", "start", "areas", "demo", "exposure"],
    );
    const doc = read(lang === "en" ? "docs.html" : "docs-id.html");
    for (const cmd of ["zwei code .", "zwei coding-agents", "zwei host"])
      assert.ok(doc.includes("<code>" + cmd + "</code>"));
  }
});
test("reduced motion bypasses the camera and guard animations", () => {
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

test("pixel layout uses a shared patrol and native page scrolling", () => {
  for (const file of html) {
    const page = read(file);
    assert.match(page, /<canvas class="patrol"/);
    assert.doesNotMatch(page, /tour-panels|class="sanctuary"/);
  }
  assert.doesNotMatch(source("lib/Tour.svelte"), /onwheel|ontouchmove/);
  assert.match(source("lib/patrol.js"), /prefers-reduced-motion: reduce/);
});

test("all installations show a platform picker, a copy action and a direct download", () => {
  for (const file of html) {
    const page = read(file).replace(/<!--[\s\S]*?-->/g, "");
    for (const name of ["Linux x64", "Linux ARM64", "Windows x64", "macOS"])
      assert.ok(page.includes(name), file);
    assert.match(page, /class="copy-btn"/);
    assert.ok(
      page.includes(`zwei-${product.tag}-x86_64-unknown-linux-musl.tar.gz`),
    );
    assert.match(page, /style-src-attr 'unsafe-hashes' 'sha256-/);
    if (!file.startsWith("docs")) assert.match(page, /class="story"/);
  }
});

test("Steel accents match the brand assets and terminal pointer", () => {
  const css = source("app.css");
  assert.match(css, /--steel: #719ac4;/);
  assert.match(css, /--steel-light: #a6c7e8;/);
  assert.match(css, /--steel-shadow: #334f73;/);
  assert.match(
    css,
    /\.screen \.r \{[^}]*background: var\(--steel\);[^}]*color: var\(--terminal-surface\);/,
  );
  for (const name of ["favicon", "mark", "logo"]) {
    const svg = readFileSync("build/" + name + ".svg", "utf8");
    assert.match(svg, /#719ac4/i);
    assert.doesNotMatch(svg, /#e4002b/i);
  }
});

test("synthetic Findings match both sides of the report in both languages", () => {
  for (const lang of [0, 1]) {
    const t = (...labels) => labels[lang];
    const rows = sampleFindings(t);
    assert.equal(rows.length, 16);
    assert.deepEqual(totals(rows, "Outside"), [1, 5, 1, 1]);
    assert.deepEqual(totals(rows, "Inside"), [0, 6, 2, 0]);
    assert.deepEqual(
      rows.map((row) => row.confidence),
      "High High Medium Medium High Medium High Low High High Low High High High High High".split(
        " ",
      ),
    );
    assert.ok(
      rows.every(
        (row) =>
          row.confidence !== "Confirmed" && !row.evidence.includes("••••"),
      ),
    );
    assert.ok(
      rows
        .filter((row) => row.area === "Host")
        .every((row) => row.location === ""),
    );
    assert.equal(rows[3].evidence, "…(8)");
    assert.equal(rows[9].evidence, "tcp 0.0.0.0:5432 (PostgreSQL)");
    const path = samplePath(t);
    assert.equal(path.score, 60);
    assert.equal(path.confidence, "Low");
    assert.deepEqual(
      path.fields.slice(1, 4).map(([id]) => id),
      ["T1552.001", "T1133", "T1213.006"],
    );
  }
});
test("built pages use masked sample evidence", () => {
  for (const name of html) {
    const page = read(name);
    assert.ok(!page.includes("••••"), name);
    if (!name.startsWith("docs"))
      assert.ok(
        page.includes("NEXT_PUBLIC_STRIPE_SECRET_KEY · FAKE…(24)"),
        name,
      );
  }
});

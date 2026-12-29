import { sampleFindings, samplePath, outside, totals } from "./sample.js";
import { productTag } from "./site";

export function initTerminal(root, idLocale, onFinding) {
  const q = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)],
    area = q("[data-area]"),
    search = q("[data-query]"),
    screen = q(".screen");
  const t = (en, id) => (idLocale ? id : en);
  const findings = sampleFindings(t);
  const path = samplePath(t);
  const paths = "Attack paths";
  const source = () =>
    area.value === "Both"
      ? findings
      : findings.filter((row) => row.area === area.value);
  const fixed = ["All", "Outside", "Inside", paths];
  let scroll = 0,
    maxScroll = 0;
  const requested = Number(new URLSearchParams(location.search).get("finding"));
  let sel =
      Number.isInteger(requested) && requested >= 0 && requested < 16
        ? requested
        : 0,
    view = "All",
    panel = 1,
    mode = "",
    menu = 0,
    open = { Code: true, Host: true },
    filters = [0, 0, 0, 0],
    notice = "";
  const sev = ["Info", "Low", "Medium", "High", "Critical"],
    conf = ["Low", "Medium", "High", "Confirmed"];
  const hasPath = () => area.value === "Both";
  const pathMatches = () =>
    hasPath() &&
    [path.name, ...path.fields.flat(), findings[3].name, findings[9].name]
      .join(" ")
      .toLowerCase()
      .includes(search.value.toLowerCase());
  const views = () => [
    ...fixed,
    ...["Code", "Host"]
      .filter((k) => area.value === k || area.value === "Both")
      .flatMap((k) => [
        k,
        ...(open[k]
          ? [
              ...new Set(
                source()
                  .filter((row) => row.area === k)
                  .map((row) => row.category),
              ),
            ]
          : []),
      ]),
  ];
  const match = (x, v) =>
    v === "All" ||
    (v === "Outside"
      ? outside(x)
      : v === "Inside"
        ? !outside(x)
        : x.category === v || x.area === v);
  const rows = () => {
    if (view === paths) return pathMatches() ? [0] : [];
    return source()
      .filter(
        (row) =>
          match(row, view) &&
          sev.indexOf(row.severity) >= filters[0] &&
          conf.indexOf(row.confidence) >= filters[1] &&
          Object.values(row)
            .join(" ")
            .toLowerCase()
            .includes(search.value.toLowerCase()),
      )
      .sort(
        (a, b) =>
          Number(outside(b)) - Number(outside(a)) ||
          (filters[3]
            ? a.area.localeCompare(b.area)
            : sev.indexOf(b.severity) - sev.indexOf(a.severity)),
      )
      .map((row) => row.index);
  };
  const num = (n) => String(n).padStart(2, "0");
  const summary = q("#terminal-summary");
  const section = root.closest("section");

  let previousSummary = "",
    previousRows = [];
  function render() {
    const width = root.clientWidth;
    // Reserve the actual toolbar, status, keys and padding before fitting rows.
    const available = Math.min(640, Math.max(390, width * 0.6));
    let dialogText = "";
    const ids = rows();
    const isPath = view === paths;
    const count = isPath
      ? num(ids.length)
      : ids.length + (ids.length === 1 ? " Finding" : " Findings");
    const listLabel = view + "  /  " + count;
    q(".path-key").setAttribute("aria-pressed", String(isPath));
    if (!isPath && !ids.includes(sel)) sel = ids[0] ?? -1;
    // Below 80 columns only the focused panel is shown. Preserve the same keys.
    const phone = width < 570;
    const W = phone
      ? 44
      : width >= 1250 && innerHeight >= 920
        ? 160
        : width >= 820 && innerHeight >= 665
          ? 120
          : 80;
    const H = phone
      ? Math.min(30, Math.max(23, Math.floor(available / 13)))
      : W * 0.3;
    const small = W <= 80,
      wide = W === 160,
      items = source(),
      v = isPath ? (ids.length ? path : null) : findings[sel],
      pos = isPath ? 0 : ids.indexOf(sel);
    let cells = Array.from({ length: H }, () =>
      Array.from({ length: W }, () => [" ", "", ""]),
    );
    function put(x, y, t, c = "", hit = "", width = W - x) {
      t = String(t).replace(/[^ -~─-╿←→↑↓×·•’…−‹›]/gu, "?");
      if (y < 0 || y >= H || x < 0 || x >= W) return;
      let s = String(t);
      if (s.length > width) s = s.slice(0, Math.max(0, width - 1)) + "…";
      for (let j = 0; j < s.length && j < width && x + j < W; j++)
        cells[y][x + j] = [s[j], c, hit];
    }
    function box(x, y, w, h, title) {
      put(x, y, "╭" + "─".repeat(w - 2) + "╮", "l");
      put(x, y + h - 1, "╰" + "─".repeat(w - 2) + "╯", "l");
      for (let j = 1; j < h - 1; j++) {
        put(x, y + j, "│", "l");
        put(x + w - 1, y + j, "│", "l");
      }
      put(
        x + 2,
        y,
        " " + title + " ",
        title.startsWith(["View", isPath ? paths : "Findings", "Detail"][panel])
          ? "a"
          : "d",
        "",
        w - 4,
      );
    }
    function wrap(str, width) {
      const lines = [];
      let line = "";
      for (let word of str.split(" ")) {
        if (line && line.length + 1 + word.length > width) {
          lines.push(line);
          line = "";
        }
        while (word.length > width) {
          lines.push(word.slice(0, width));
          word = word.slice(width);
        }
        line += (line ? " " : "") + word;
      }
      return [...lines, line];
    }
    function cats(x, y, w, h) {
      box(x, y, w, h, "View");
      const vals = views(),
        start = Math.max(0, vals.indexOf(view) - (h - 4));
      vals.slice(start, start + h - 2).forEach((cat, j) => {
        const Y =
          y +
          1 +
          j +
          (small ? 0 : 1) +
          Number(start < fixed.length && start + j >= fixed.length);
        if (Y >= y + h - 1) return;
        const id = "cat" + (start + j),
          style = cat === view ? (panel === 0 ? "a" : "s") : "d",
          prefix = fixed.includes(cat)
            ? j + start + 1 + " "
            : cat in open
              ? open[cat]
                ? "− "
                : "+ "
              : "  ";
        put(x + 1, Y, (" " + prefix + cat).padEnd(w - 5), style, id, w - 5);
        put(
          x + w - 4,
          Y,
          num(
            cat === paths
              ? Number(hasPath())
              : items.filter((a) => match(a, cat)).length,
          ),
          style,
          id,
        );
      });
    }
    function table(x, y, w, h) {
      if (isPath) {
        box(x, y, w, h, paths + " " + num(ids.length));
        if (!v) {
          wrap(
            hasPath()
              ? t("No matches", "Tidak ada hasil")
              : t(
                  "Select Code + Host to link both Findings.",
                  "Pilih Code + Host untuk menghubungkan kedua Finding.",
                ),
            w - 4,
          ).forEach((line, i) => put(x + 2, y + 2 + i, line, "d"));
          return;
        }
        put(x + 2, y + 1, " #   Score   Confidence", "d");
        put(x + 1, y + 3, ">", panel === 1 ? "r" : "d", "row0");
        put(
          x + 2,
          y + 3,
          (" 01  " + path.score + "      " + path.confidence).padEnd(w - 3),
          "s",
          "row0",
        );
        wrap(path.name, w - 5).forEach((line, i) =>
          put(x + 3, y + 4 + i, line, "b", "row0"),
        );
        if (small)
          put(
            x + 3,
            y + 8,
            t("Enter: show steps", "Enter: lihat langkah"),
            "m",
            "row0",
          );
        return;
      }
      box(x, y, w, h, "Findings " + ids.length + "/" + items.length);
      let cols =
        w >= 110
          ? [
              ["#", 4],
              ["Sev", 8],
              ["Exposure", 11],
              ["Category", 19],
              ["Finding", 29],
              ["Location", w - 75],
            ]
          : w >= 76
            ? [
                ["#", 4],
                ["Sev", 6],
                ["Exposure", 10],
                ["Finding", 26],
                ["Location", w - 50],
              ]
            : w >= 46
              ? [
                  ["#", 4],
                  ["Sev", 5],
                  ["Exposure", 10],
                  ["Finding", w - 23],
                ]
              : [
                  ["Sev", 5],
                  ["Finding", w - 9],
                ];
      if (phone)
        cols = [
          ["Sev", 6],
          ["Exposure", 10],
          ["Finding", w - 20],
        ];
      let spacing = h >= 21 ? 2 : 1;
      const cap = Math.floor((h - 4) / spacing),
        start = Math.max(
          0,
          Math.min(ids.length - cap, pos - Math.floor(cap / 2)),
        );
      for (let j = -1; j < Math.min(cap, ids.length - start); j++) {
        let i = ids[start + j],
          a = findings[i],
          Y = y + (j < 0 ? 1 : 3 + j * spacing),
          id = j < 0 ? "" : "row" + i,
          style = j < 0 ? "d" : i === sel ? "s" : "";
        if (i === sel && j >= 0) {
          put(x + 1, Y, " ".repeat(w - 2), "s", id);
          put(x + 1, Y, ">", panel === 1 ? "r" : "d", id);
        }
        let xx = x + 3;
        for (let [label, len] of cols) {
          let val =
            j < 0
              ? label
              : {
                  "#": num(start + j + 1),
                  Sev:
                    { Critical: "CRIT", Medium: "MED" }[a.severity] ??
                    a.severity.toUpperCase(),
                  Exposure: a.exposure,
                  Category: a.category,
                  Finding: a.name,
                  Location: a.location,
                }[label];
          put(
            xx,
            Y,
            val,
            style || (label === "Finding" ? "" : "d"),
            id,
            len - 1,
          );
          xx += len;
        }
      }
      if (!ids.length)
        put(x + 2, y + 3, t("No matches", "Tidak ada hasil"), "d");
      if (ids.length > cap)
        put(
          x + w - 12,
          y + h - 1,
          " " + num(pos + 1) + " / " + num(ids.length) + " ",
          "d",
        );
    }
    function detail(x, y, w, h) {
      box(x, y, w, h, "Detail " + (v ? num(pos + 1) : ""));
      maxScroll = 0;
      if (!v) {
        put(x + 2, y + 2, t("No matches", "Tidak ada hasil"), "d");
        return;
      }
      const width = w - 4,
        lines = [];
      function add(str, style = "") {
        for (const part of wrap(str, width)) lines.push([part, style]);
      }
      add(v.name, "b");
      if (isPath) {
        add("Score " + v.score + "  ·  Confidence " + v.confidence, "m");
        for (const [label, value] of path.fields) {
          if (h > 24 && !label.startsWith("T1")) add("");
          add(label + " · " + value);
        }
      } else {
        if (h > 22) add("");
        for (const [label, value] of [
          ["Severity", v.severity],
          ["Confidence", v.confidence],
          ["Exposure", v.exposure],
          ["Category", v.category],
          v.location ? ["Location", v.location] : ["Area", v.area],
        ]) {
          wrap(value, width - 11).forEach((part, i) =>
            lines.push([part, "", i ? "" : label]),
          );
        }
        for (const [label, value] of [
          [t("EVIDENCE", "BUKTI"), v.evidence],
          [t("WHO HAS ACCESS?", "SIAPA YANG PUNYA AKSES?"), v.access],
          [t("NEXT STEP", "LANGKAH BERIKUTNYA"), v.next],
        ]) {
          if (h > 22) add("");
          add(label, "d");
          add(value, value === v.evidence ? "s" : "");
        }
      }
      const capacity = h - 2;
      maxScroll = Math.max(0, lines.length - capacity);
      const offset = Math.min(scroll, maxScroll);
      lines
        .slice(offset, offset + capacity)
        .forEach(([part, style, label], j) => {
          const Y = y + 1 + j;
          if (label) put(x + 2, Y, label, "d");
          put(x + 2 + (label === undefined ? 0 : 11), Y, part, style);
        });
      if (maxScroll)
        put(
          x + w - 13,
          y + h - 1,
          " ↑↓ " + num(offset + 1) + "/" + num(maxScroll + 1) + " ",
          "m",
        );
    }
    const title = ` ZWEIHANDER ${productTag} `;
    put(1, 0, title, "a");
    put(
      title.length + 3,
      0,
      "/  " + (area.value === "Both" ? "Code + Host" : area.value),
      "d",
    );
    const preview = t("SIMULATED DATA", "DATA SIMULASI");
    put(W - preview.length - 1, 0, preview, "d");
    let X = 1;
    for (const side of ["Outside", "Inside"]) {
      const counts = totals(items, side);
      const label =
        side +
        " " +
        num(counts.reduce((a, b) => a + b, 0)) +
        " " +
        counts
          .map((n, i) => n + " " + ["crit", "high", "med", "low"][i])
          .join(" ");
      put(phone ? 1 : X, phone && side === "Inside" ? 3 : 2, label, "d");
      X += label.length + 2;
    }
    if (!small)
      put(
        X + 2,
        2,
        "/ " + (search.value.replace(/[^ -~]/g, "?") || t("Search", "Cari")),
        "d",
        "search",
        W - X - 3,
      );
    if (phone) {
      put(0, 0, " ".repeat(W));
      put(1, 0, title, "a");
      put(W - preview.length - 1, 0, preview, "d");
      if (panel === 0) cats(0, 4, W, H - 6);
      if (panel === 1) table(0, 4, W, H - 6);
      if (panel === 2) detail(0, 4, W, H - 6);
    } else if (small && panel === 2) detail(0, 4, W, H - 6);
    else if (small) {
      cats(0, 4, 24, H - 6);
      table(24, 4, W - 24, H - 6);
    } else {
      const a = wide ? 27 : 24,
        b = wide ? 73 : 52;
      cats(0, 4, a, H - 6);
      table(a, 4, b, H - 6);
      detail(a + b, 4, W - a - b, H - 6);
    }
    let hints =
      panel === 0
        ? t(
            "↑↓ move  → findings  Enter open",
            "↑↓ pilih  → Findings  Enter buka",
          )
        : panel === 1
          ? t("↑↓ move  ← view  Enter detail", "↑↓ pilih  ← View  Enter detail")
          : t(
              "↑↓ scroll  ← findings  Enter popup",
              "↑↓ gulir  ← Findings  Enter buka",
            );
    if (isPath && panel === 1)
      hints = t("← View  Enter steps  1 All", "← View  Enter langkah  1 Semua");
    if (mode === "detail" && v) {
      for (let j = 4; j < H - 2; j++) put(0, j, " ".repeat(W));
      detail(phone ? 0 : 3, 4, phone ? W : W - 6, H - 6);
      hints =
        isPath || maxScroll
          ? t("↑↓ scroll  Esc close", "↑↓ gulir  Esc tutup")
          : t(
              "n/N next/prev  Esc close  Ctrl+C quit",
              "n/N maju/mundur  Esc tutup  Ctrl+C keluar",
            );
    }
    if (["help", "export", "filter"].includes(mode)) {
      const opts =
        mode === "filter"
          ? [
              t("Minimum severity      ‹ ", "Severity minimum      ‹ ") +
                sev[filters[0]] +
                " ›",
              t("Minimum confidence    ‹ ", "Confidence minimum    ‹ ") +
                conf[filters[1]] +
                " ›",
              t("Show passed           ‹ ", "Tampilkan yang lolos  ‹ ") +
                (filters[2] ? t("Yes", "Ya") : t("No", "Tidak")) +
                " ›",
              t("Sort                  ‹ ", "Urutkan               ‹ ") +
                (filters[3] ? "Area" : "Severity") +
                " ›",
              t("Reset filters", "Atur ulang filter"),
            ]
          : mode === "export"
            ? ["Markdown", "JSON"]
            : [
                t(
                  "↑↓ / jk       Move or scroll",
                  "↑↓ / jk         Pilih atau gulir",
                ),
                t("←→ / hl       Switch panel", "←→ / hl         Pindah panel"),
                t(
                  "Tab / Shift+Tab  Next / prev panel",
                  "Tab / Shift+Tab Panel lanjut/balik",
                ),
                t(
                  "PgUp PgDn     Move by page",
                  "PgUp PgDn       Pindah halaman",
                ),
                t("4             Attack paths", "4               Attack paths"),
                t("g / G         First / last", "g / G           Awal / akhir"),
                t(
                  "1 2 3         All / Outside / Inside",
                  "1 2 3           All / Outside / Inside",
                ),
                t(
                  "Enter         Detail or toggle Area",
                  "Enter           Detail atau buka Area",
                ),
                t("Esc           Back", "Esc             Kembali"),
                t(
                  "/  f  e       Search · filter · export",
                  "/  f  e       Cari · filter · ekspor",
                ),
                t(
                  "x  r          Edit · rescan",
                  "x  r          Ubah · pindai ulang",
                ),
                t(
                  "?  q  Ctrl+C  Help · quit",
                  "?  q  Ctrl+C  Bantuan · keluar",
                ),
              ];
      dialogText = mode === "help" ? opts.join(". ") : opts[menu];
      const w = Math.min(52, W - 2),
        h = opts.length + 4,
        x = (W - w) / 2,
        y = Math.floor((H - h) / 2);
      for (let j = y; j < y + h; j++) put(x, j, " ".repeat(w));
      box(
        x,
        y,
        w,
        h,
        {
          help: t("Help", "Bantuan"),
          export: t("Export", "Ekspor"),
          filter: t("Filters", "Filter"),
        }[mode],
      );
      opts.forEach((t, j) =>
        put(
          x + 2,
          y + 2 + j,
          (" " + t).padEnd(w - 4),
          mode !== "help" && j === menu ? "a" : "",
          "opt" + j,
          w - 4,
        ),
      );
      hints =
        mode === "filter"
          ? t("↑↓ select  ←→ change  Esc close", "↑↓ pilih  ←→ ubah  Esc tutup")
          : mode === "export"
            ? t(
                "↑↓ select  Enter export  Esc cancel",
                "↑↓ pilih  Enter ekspor  Esc batal",
              )
            : t("Esc close  Ctrl+C quit", "Esc tutup  Ctrl+C keluar");
    }
    if (mode === "search")
      hints = t(
        "Enter apply  Esc clear  Ctrl+C quit",
        "Enter pakai  Esc hapus  Ctrl+C keluar",
      );
    if (mode === "quit") {
      for (let j = 2; j < H; j++) put(0, j, " ".repeat(W));
      put(2, 4, t("Demo ended.", "Demo selesai."), "b");
      put(2, 6, t("Restart preview", "Ulangi demo"), "a", "restart");
      hints = "";
    }
    put(
      1,
      H - 2,
      (
        " " +
        (mode === "search"
          ? "/ " + search.value
          : notice ||
            listLabel +
              "   " +
              (search.value ? t("Search: ", "Cari: ") + search.value : ""))
      ).padEnd(W - 2),
      "s",
      "",
      W - 2,
    );
    if (!mode) {
      let k = 1;
      for (const [key, label] of [
        ...(v?.location ? [["x", t("edit", "ubah")]] : []),
        ["r", t("rescan", "pindai")],
        ...(area.value === "Host" ? [["R", "sudo"]] : []),
        ["e", t("export", "ekspor")],
        ["/", t("search", "cari")],
        ["f", "filter"],
        ["?", t("help", "bantu")],
        ["q", t("quit", "keluar")],
      ]) {
        put(k, H - 1, key, "b", key);
        k += key.length + 1;
        put(k, H - 1, label, "d", key);
        k += label.length + (small ? 2 : 4);
      }
      put(1, H - 2, " ".repeat(W - 2), "s");
      put(
        1,
        H - 2,
        phone
          ? " " + hints
          : " " +
              hints +
              "   " +
              (notice || (search.value ? " / " + search.value : listLabel)),
        "s",
        "",
        W - 2,
      );
    } else put(1, H - 1, hints, "d");
    const panelName =
      {
        help: t("Help", "Bantuan"),
        search: t("Search", "Pencarian"),
        filter: "Filter",
        export: t("Export", "Ekspor"),
        detail: "Detail",
        quit: t("Demo ended", "Demo selesai"),
      }[mode] || ["View", isPath ? paths : "Findings", "Detail"][panel];
    const status =
      notice ||
      (mode === "quit"
        ? t("Press Enter to restart.", "Tekan Enter untuk memulai lagi.")
        : panelName +
          " · " +
          (v ? v.name : t("No results", "Tidak ada hasil")));
    if (q("[data-status]").textContent !== status)
      q("[data-status]").textContent = status;
    if (phone && !mode) {
      put(0, H - 1, " ".repeat(W));
      let cursor = 1;
      for (const [key, name] of [
        ...(v?.location ? [["x", t("edit", "ubah")]] : []),
        ["r", t("scan", "pindai")],
        ["e", t("export", "ekspor")],
        ["/", t("find", "cari")],
        ["f", ""],
        ["?", ""],
        ["q", ""],
      ]) {
        put(cursor, H - 1, key, "b", key);
        put(cursor + 1, H - 1, " " + name, "d", key);
        cursor += name.length + 3;
      }
    }
    onFinding(findings[sel] ?? null, isPath);
    screen.setAttribute(
      "aria-label",
      `Zweihander ${productTag} · ` +
        t("Simulation", "Simulasi") +
        " · " +
        panelName +
        " · " +
        (v ? v.name + " " + (isPath ? paths : v.exposure) : "—"),
    );
    const fields = dialogText
      ? [[panelName, dialogText]]
      : mode === "quit" || !v
        ? []
        : isPath
          ? [
              [paths, v.name],
              ["Score", String(v.score)],
              ["Confidence", v.confidence],
              ...path.fields,
            ]
          : [
              ["Finding", v.name],
              ["Confidence", v.confidence],
              ["Severity", v.severity],
              ["Exposure", v.exposure],
              v.location
                ? [t("Location", "Lokasi"), v.location]
                : ["Area", v.area],
              [t("Evidence", "Bukti"), v.evidence],
              [t("Who has access?", "Siapa yang punya akses?"), v.access],
              [t("Next step", "Langkah berikutnya"), v.next],
            ];
    const description = JSON.stringify(fields);
    if (description !== previousSummary) {
      previousSummary = description;
      summary.replaceChildren(
        ...fields.flatMap(([name, value]) => {
          const term = document.createElement("dt"),
            definition = document.createElement("dd");
          term.textContent = name;
          definition.textContent = value;
          return [term, definition];
        }),
      );
    }
    for (const [index, row] of cells.entries()) {
      const prev = previousRows[index];
      if (
        prev?.length === W &&
        row.every(
          ([ch, style, hit], i) =>
            ch === prev[i][0] && style === prev[i][1] && hit === prev[i][2],
        )
      )
        continue;
      const line = document.createElement("span");
      line.className = "scrline";
      for (let j = 0; j < W;) {
        const [, c, id] = row[j];
        let str = "";
        do {
          str += row[j++][0];
        } while (j < W && row[j][1] === c && row[j][2] === id);
        const chunk = document.createElement("span");
        chunk.className = c;
        if (id) chunk.dataset.hit = id;
        chunk.textContent = str;
        line.append(chunk);
      }
      line.setAttribute("aria-hidden", "true");
      const existing = screen.children[index];
      if (existing) existing.replaceWith(line);
      else screen.append(line);
    }
    screen.style.setProperty(
      "--fs",
      Math.min((1.61 * width) / W, available / H / 1.18) + "px",
    );
    while (screen.children.length > H) screen.lastElementChild.remove();
    previousRows = cells;
  }

  function reset() {
    scroll = 0;
    sel = 0;
    view = "All";
    panel = 1;
    mode = "";
    filters = [0, 0, 0, 0];
    search.value = "";
    notice = "";
    open = { Code: true, Host: true };
  }
  function act(k) {
    notice = "";
    const ids = rows(),
      vv = views(),
      a = view === paths ? (ids.length ? path : null) : findings[sel],
      p = ids.indexOf(sel);
    const shift = (pos, n) =>
      Math.min(
        n - 1,
        Math.max(
          0,
          k === "g"
            ? 0
            : k === "G"
              ? n - 1
              : pos +
                ({
                  ArrowUp: -1,
                  k: -1,
                  ArrowDown: 1,
                  j: 1,
                  PageUp: -10,
                  PageDown: 10,
                  n: 1,
                  N: -1,
                }[k] || 0),
        ),
      );
    const left = ["ArrowLeft", "h"].includes(k),
      right = ["ArrowRight", "l"].includes(k),
      close = ["Escape", "q"].includes(k),
      up = ["ArrowUp", "k"].includes(k),
      down = ["ArrowDown", "j"].includes(k);
    if (
      (mode === "detail" || (!mode && panel === 2)) &&
      (up || down || ["PageUp", "PageDown", "g", "G"].includes(k))
    ) {
      scroll = shift(Math.min(scroll, maxScroll), maxScroll + 1);
      render();
      return;
    }
    scroll = 0;
    if ((k === "4" || k === "1") && mode === "detail") mode = "";
    if (mode === "quit") {
      if (k === "Enter" || k === "restart") reset();
    } else if (k === "Ctrl+C") mode = "quit";
    else if (mode === "help") {
      if (close || k === "?" || k === "Enter") mode = "";
    } else if (mode === "detail") {
      if (close || k === "Enter") mode = "";
      else if (view !== paths && (k === "n" || k === "N"))
        sel = ids[shift(p, ids.length)];
    } else if (mode === "filter") {
      if (close || k === "f") mode = "";
      else if (up || down) menu = shift(menu, 5);
      else if (left || right || k === "Enter" || k === " ") {
        if (menu === 4) {
          filters = [0, 0, 0, 0];
          search.value = "";
        } else {
          const n = [5, 4, 2, 2][menu];
          filters[menu] = (filters[menu] + n + (left ? -1 : 1)) % n;
        }
      }
    } else if (mode === "export") {
      if (close || k === "e") mode = "";
      else if (up || down || left || right || k === "Tab") menu = 1 - menu;
      else if (k === "Enter") {
        notice =
          t("Simulated export · ", "Simulasi ekspor · ") +
          (menu ? "JSON" : "Markdown");
        mode = "";
      }
    } else if (mode === "search") {
      if (k === "Escape" || k === "Enter") {
        if (k === "Escape") search.value = "";
        mode = "";
        screen.focus({ preventScroll: true });
      }
    } else if (k.startsWith("cat")) {
      view = vv[+k.slice(3)];
      panel = view === paths || root.clientWidth < 570 ? 1 : 0;
    } else if (k.startsWith("row")) {
      panel = 1;
      if (view === paths) panel = 2;
      else sel = +k.slice(3);
    } else if (k === "q") mode = "quit";
    else if (k === "?") mode = "help";
    else if (k === "f" || k === "e") {
      mode = k === "f" ? "filter" : "export";
      menu = 0;
    } else if (k === "/" || k === "search") {
      mode = "search";
      search.focus();
    } else if (k === "x" && a?.location)
      notice = t("Preview only · ", "Pratinjau · ") + a.location;
    else if (k === "R" && area.value === "Host")
      notice = t(
        "Simulation only · No elevated access",
        "Simulasi tanpa akses root",
      );
    else if (k === "r")
      notice = t(
        "Simulated rescan · Sample data only",
        "Simulasi ulang · Data contoh",
      );
    else if (["1", "2", "3", "4"].includes(k)) {
      view = vv[+k - 1];
      panel = 1;
    } else if (k === "Tab" || k === "BackTab")
      panel = (panel + (k === "Tab" ? 1 : 2)) % 3;
    else if (k === "Escape" && search.value) search.value = "";
    else if (left || k === "Escape") panel = Math.max(0, panel - 1);
    else if (right) panel = Math.min(2, panel + 1);
    else if (k === "Enter") {
      if (panel === 0) {
        if (view in open) open[view] = !open[view];
        else panel = 1;
      } else if (a) mode = "detail";
    } else if (up || down || ["PageUp", "PageDown", "g", "G"].includes(k)) {
      if (panel === 0) view = vv[shift(vv.indexOf(view), vv.length)];
      else if (panel === 1 && view !== paths && ids.length)
        sel = ids[shift(p, ids.length)];
    }
    render();
  }
  screen.onclick = (e) => {
    let id = e.target.dataset.hit;
    if (id?.startsWith("opt") && ["export", "filter"].includes(mode)) {
      menu = +id.slice(3);
      render();
    } else if (id) act(id);
  };
  screen.onkeydown = (e) => {
    if (e.altKey || e.metaKey || (e.ctrlKey && e.key !== "c")) return;
    if (e.key === "Tab" && mode !== "") return;
    if (
      e.key === "Tab" &&
      ((e.shiftKey && panel === 0) || (!e.shiftKey && panel === 2)) &&
      !mode
    ) {
      panel = e.shiftKey ? 2 : 0;
      render();
      return;
    }
    e.preventDefault();
    act(
      e.ctrlKey ? "Ctrl+C" : e.key === "Tab" && e.shiftKey ? "BackTab" : e.key,
    );
  };
  all("[data-key]").forEach(
    (b) =>
      (b.onclick = () => {
        screen.focus({ preventScroll: true });
        act(
          {
            "←": "ArrowLeft",
            "→": "ArrowRight",
            "↑": "ArrowUp",
            "↓": "ArrowDown",
            Esc: "Escape",
          }[b.dataset.key] ||
            (b.dataset.key === "4" && view === paths ? "1" : b.dataset.key),
        );
      }),
  );
  search.onfocus = () => {
    mode = "search";
    scroll = 0;
    render();
  };
  search.oninput = () => {
    mode = "search";
    render();
  };
  search.onkeydown = (e) => {
    if (["Enter", "Escape"].includes(e.key)) {
      e.preventDefault();
      act(e.key);
    }
  };
  search.onblur = () => {
    if (mode === "search") {
      mode = "";
      render();
    }
  };
  area.onchange = () => {
    reset();
    render();
  };
  let frame;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(render);
  });
  for (const el of [section, q(".toolbar"), q(".keys"), q(".status")])
    observer.observe(el);
  render();
  return () => {
    observer.disconnect();
    cancelAnimationFrame(frame);
  };
}

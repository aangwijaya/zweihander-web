import { productTag } from "./site";

export function initTerminal(root, idLocale, onFinding) {
  const q = (s) => root.querySelector(s),
    all = (s) => [...root.querySelectorAll(s)],
    area = q("[data-area]"),
    search = q("[data-query]"),
    screen = q(".screen");
  const data = {
    Code: [
      [
        "Key in browser bundle",
        "internet",
        ".env.production:8",
        "NEXT_PUBLIC_API_KEY=EXAMPLE••••",
        "Anyone can download the public app’s JavaScript and read this server key.",
        "Rotate the key and keep its replacement on the server.",
        "Public app",
      ],
      [
        "Published source map",
        "internet",
        "public/app.js.map",
        "app.js.map",
        "This public source map includes the app’s original source files.",
        "Remove the map from the public build.",
        "Public app",
      ],
      [
        "Committed .env file",
        "repo",
        "config/.env:3",
        "TOKEN=FAKE••••",
        "Anyone with access to this private repository can read the committed token.",
        "Rotate the token and remove the file from version control.",
        "Repo readers",
      ],
      [
        "Token in MCP config",
        "repo",
        ".mcp.json:12",
        "Authorization: Bearer EXAMPLE••••",
        "The MCP configuration includes a token visible to readers of this private repository.",
        "Rotate the token and supply it outside version control.",
        "Repo readers",
      ],
    ],
    Host: [
      [
        "Redis on the network",
        "network",
        "redis.conf",
        "bind 0.0.0.0",
        "Clients on this internal network can reach the Redis port.",
        "Restrict the listener to the interfaces that need it.",
        "Internal clients",
      ],
      [
        "Database listener",
        "network",
        "postgresql.conf",
        "listen_addresses = '*'",
        "The database accepts connections from this private network. Access to data still requires authentication.",
        "Limit the listener to the required interfaces.",
        "Internal clients",
      ],
      [
        "Readable .env file",
        "local",
        "/srv/app/.env",
        "-rw-r--r--   .env",
        "Other users signed in to this server can read the app’s environment file.",
        "Limit read access to the accounts that need it.",
        "Local users",
      ],
      [
        "App running as root",
        "local",
        "app.service",
        "User=root",
        "The local service runs with root privileges. A process running as the service inherits them.",
        "Use a dedicated service account with limited permissions.",
        "Local process",
      ],
    ],
  };
  data.Code.splice(
    2,
    0,
    [
      "Public debug output",
      "internet",
      "config/app.env:5",
      "DEBUG=true",
      "This public deployment returns diagnostic details in error responses.",
      "Disable debug output in production.",
      "Public app",
    ],
    [
      "Public client token",
      "internet",
      "client/.env:4",
      "VITE_SERVER_TOKEN=FAKE••••",
      "A server token appears in the public client build.",
      "Rotate the token and move the operation to the server.",
      "Public app",
    ],
  );
  data.Code.push(
    [
      "Shell on project open",
      "repo",
      ".vscode/tasks.json:16",
      "runOn: folderOpen",
      "A contributor can change a task that runs when a trusted workspace opens.",
      "Review automatic tasks before trusting a workspace.",
      "Repo contributor",
    ],
    [
      "Unsafe model output",
      "content",
      "src/render.ts:42",
      "innerHTML = modelOutput",
      "Untrusted content can influence model output inserted as HTML.",
      "Render text or sanitize HTML before display.",
      "Content author",
    ],
  );
  data.Host.splice(
    2,
    0,
    [
      "Admin port exposed",
      "network",
      "admin.conf",
      "listen 0.0.0.0:8080",
      "Internal clients can reach the administration panel.",
      "Restrict access to the management network.",
      "Internal clients",
    ],
    [
      "SSH root login",
      "network",
      "sshd_config:12",
      "PermitRootLogin yes",
      "This SSH service permits direct root login from the private network with valid credentials.",
      "Review privileged access and use named accounts.",
      "Internal clients",
    ],
  );
  data.Host.push(
    [
      "Readable private key",
      "local",
      "/srv/app/deploy.key",
      "-rw-r--r--   deploy.key",
      "Other local users can read the deployment key.",
      "Restrict file access and rotate the key.",
      "Local users",
    ],
    [
      "Writable system path",
      "local",
      "/etc/example.d",
      "drwxrwxrwx   example.d",
      "Local users can modify this configuration directory.",
      "Review ownership and remove unnecessary write access.",
      "Local users",
    ],
  );
  const attrs = {
    Code: [
      "High|Client exposure",
      "Low|Config",
      "Medium|Config",
      "High|Client exposure",
      "High|Secrets",
      "High|AI leak",
      "Medium|AI leak",
      "Medium|LLM App",
    ],
    Host: [
      "High|Network",
      "Medium|Network",
      "High|Network",
      "Medium|SSH",
      "High|Deploy",
      "Medium|Deploy",
      "High|Deploy",
      "High|Filesystem",
    ],
  };
  for (const a of Object.keys(data))
    data[a].forEach((x, i) => x.push(...attrs[a][i].split("|")));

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
  // All evidence and report metadata are synthetic. Keep terminal labels and shortcuts familiar.

  const t = (en, id) => (idLocale ? id : en);
  if (idLocale) {
    const translations = [
      [
        "Kunci di browser",
        "Siapa pun bisa mengunduh JavaScript aplikasi publik ini dan membaca kunci server.",
        "Rotasi kunci dan simpan penggantinya di server.",
      ],
      [
        "Source map publik",
        "Source map publik memuat kode sumber asli aplikasi.",
        "Hapus source map dari build publik.",
      ],
      [
        "Debug di produksi",
        "Aplikasi publik ini menampilkan detail diagnostik saat terjadi kesalahan.",
        "Matikan debug di produksi.",
      ],
      [
        "Token di klien",
        "Token server terlihat di build klien publik.",
        "Rotasi token dan pindahkan operasi ke server.",
      ],
      [
        "Berkas .env di repo",
        "Kontributor repositori dapat mengakses token yang tersimpan di sini.",
        "Rotasi token dan keluarkan berkas dari kontrol versi.",
      ],
      [
        "Token di konfigurasi MCP",
        "Kontributor repo bisa melihat token di konfigurasi MCP.",
        "Rotasi token dan simpan di luar repositori.",
      ],
      [
        "Shell saat proyek dibuka",
        "Kontributor bisa mengubah tugas otomatis saat workspace tepercaya dibuka.",
        "Tinjau tugas otomatis sebelum memercayai workspace.",
      ],
      [
        "Output model tanpa filter",
        "Konten luar bisa memengaruhi output model yang dimasukkan sebagai HTML.",
        "Tampilkan teks atau sanitasi HTML terlebih dahulu.",
      ],
      [
        "Redis di jaringan",
        "Klien di jaringan internal bisa menjangkau port Redis.",
        "Batasi akses ke antarmuka yang diperlukan.",
      ],
      [
        "Akses basis data",
        "Basis data menerima koneksi jaringan privat. Akses data tetap memerlukan autentikasi.",
        "Batasi antarmuka yang menerima koneksi.",
      ],
      [
        "Port admin terbuka",
        "Klien internal dapat menjangkau panel admin.",
        "Batasi akses ke jaringan pengelola.",
      ],
      [
        "Login root lewat SSH",
        "SSH menerima login root dengan kredensial valid dari jaringan privat.",
        "Tinjau akses khusus dan gunakan akun individu.",
      ],
      [
        "Akses berkas .env",
        "Pengguna lain di server ini bisa membaca berkas lingkungan aplikasi.",
        "Batasi izin baca sesuai kebutuhan akun.",
      ],
      [
        "Aplikasi sebagai root",
        "Proses layanan lokal ini mewarisi hak akses root.",
        "Gunakan akun layanan dengan hak akses terbatas.",
      ],
      [
        "Kunci privat terbaca",
        "Pengguna lokal lain bisa membaca kunci deployment.",
        "Batasi akses berkas dan rotasi kunci.",
      ],
      [
        "Direktori bisa ditulis",
        "Pengguna lokal bisa mengubah direktori konfigurasi ini.",
        "Periksa kepemilikan dan batasi akses tulis.",
      ],
    ];
    [...data.Code, ...data.Host].forEach((x, i) => {
      [x[0], x[4], x[5]] = translations[i];
    });
  }

  for (const a of ["Code", "Host"])
    data[a].forEach((x, i) => x.push(a, [3, 2, 1, 2, 3, 2, 1, 2][i]));
  const source = () =>
    area.value === "Both" ? [...data.Code, ...data.Host] : data[area.value];
  const outside = (x) => ["repo", "internet", "content"].includes(x[1]);
  const views = () => [
    "All",
    "Outside",
    "Inside",
    ...["Code", "Host"]
      .filter((k) => area.value === k || area.value === "Both")
      .flatMap((k) => [
        k,
        ...(open[k] ? [...new Set(data[k].map((x) => x[8]))] : []),
      ]),
  ];
  const match = (x, v) =>
    v === "All" ||
    (v === "Outside"
      ? outside(x)
      : v === "Inside"
        ? !outside(x)
        : x[8] === v || x[9] === v);
  const rows = () =>
    source()
      .map((x, i) => i)
      .filter((i) => {
        const x = source()[i];
        return (
          match(x, view) &&
          sev.indexOf(x[7]) >= filters[0] &&
          x[10] >= filters[1] &&
          x.join(" ").toLowerCase().includes(search.value.toLowerCase())
        );
      })
      .sort((a, b) => {
        let x = source()[a],
          y = source()[b];
        return (
          Number(outside(y)) - Number(outside(x)) ||
          (filters[3]
            ? x[9].localeCompare(y[9])
            : sev.indexOf(y[7]) - sev.indexOf(x[7]))
        );
      });
  const num = (n) => String(n).padStart(2, "0");
  const summary = q("#terminal-summary");
  const section = root.closest("section");
  const terminalWindow = q(".window");
  let previousSummary = "",
    previousRows = [];
  function render() {
    const width = root.clientWidth;
    // Reserve the actual toolbar, status, keys and padding before fitting rows.
    const chrome = root.offsetHeight - terminalWindow.offsetHeight;
    const available = section.clientHeight - chrome - 12;
    let dialogText = "";
    const ids = rows();
    if (!ids.includes(sel)) sel = ids[0] ?? -1;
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
      v = items[sel],
      pos = ids.indexOf(sel);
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
        title.startsWith(["View", "Findings", "Detail"][panel]) ? "a" : "d",
        "",
        w - 4,
      );
    }
    function text(x, y, w, str, c = "") {
      let line = "";
      for (let word of str.split(" ")) {
        if (line && line.length + word.length + 1 > w) {
          put(x, y++, line, c, "", w);
          line = "";
        }
        line += (line ? " " : "") + word;
      }
      put(x, y++, line, c, "", w);
      return y;
    }

    function cats(x, y, w, h) {
      box(x, y, w, h, "View");
      const vals = views(),
        start = Math.max(0, vals.indexOf(view) - (h - 4));
      vals.slice(start, start + h - 2).forEach((cat, j) => {
        let Y = y + 1 + j + (small ? 0 : 1 + Math.floor(j / 4)),
          id = "cat" + (start + j),
          style = cat === view ? (panel === 0 ? "a" : "s") : "d",
          prefix = ["All", "Outside", "Inside"].includes(cat)
            ? j + start + 1 + " "
            : cat in open
              ? open[cat]
                ? "− "
                : "+ "
              : "  ";
        put(x + 1, Y, (" " + prefix + cat).padEnd(w - 2), style, id, w - 2);
        put(
          x + w - 4,
          Y,
          num(items.filter((a) => match(a, cat)).length),
          style,
          id,
        );
      });
    }
    function table(x, y, w, h) {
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
                  ["Sev", 4],
                  ["Finding", w - 8],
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
          a = items[i],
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
                  "#": num(i + 1),
                  Sev: a[7] === "Medium" ? "MED" : a[7].toUpperCase(),
                  Exposure: a[1],
                  Category: a[8],
                  Finding: a[0],
                  Location: a[2],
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
      box(x, y, w, h, "Detail " + (v ? num(sel + 1) : ""));
      if (!v) {
        put(
          x + 2,
          y + 2,
          t("No matching Findings", "Tidak ada Finding yang sesuai"),
          "d",
        );
        return;
      }
      const X = x + 2,
        T = w - 4;
      let Y = y + (h > 22 ? 2 : 1);
      Y = text(X, Y, T, v[0], "b");
      Y += h > 22 ? 1 : 0;
      for (const [k, t] of [
        ["Severity", v[7]],
        ["Confidence", conf[v[10]]],
        ["Exposure", v[1]],
        ["Category", v[8]],
        ["Location", v[2]],
      ]) {
        put(X, Y, k, "d");
        Y = text(X + 11, Y, T - 11, t);
      }
      const gap = h > 30 ? 3 : h > 25 ? 2 : h > 21 ? 1 : 0;
      Y += gap;
      put(X, Y++, t("EVIDENCE", "BUKTI"), "d");
      Y = text(X, Y, T, v[3], "s");
      Y += gap;
      put(X, Y++, t("WHO HAS ACCESS?", "SIAPA YANG PUNYA AKSES?"), "d");
      Y = text(X, Y, T, v[4]);
      Y += gap;
      put(X, Y++, t("NEXT STEP", "LANGKAH BERIKUTNYA"), "d");
      text(X, Y, T, v[5]);
    }
    const title = ` ZWEIHANDER ${productTag} `;
    put(1, 0, title, "a");
    put(
      title.length + 3,
      0,
      "/  " + (area.value === "Both" ? "Code + Host" : area.value),
      "d",
    );
    const preview = t(
      "DESIGN PREVIEW  /  SIMULATION",
      "PRATINJAU DESAIN  /  SIMULASI",
    );
    put(W - preview.length - 1, 0, preview, "d");
    let X = 1;
    for (const side of ["Outside", "Inside"]) {
      const a = items.filter((x) => match(x, side));
      let t =
        side +
        " " +
        num(a.length) +
        "  " +
        ["High", "Medium", "Low"]
          .map(
            (s, i) =>
              a.filter((x) => x[7] === s).length +
              " " +
              ["high", "med", "low"][i],
          )
          .join("  ");
      put(X, 2, t, "d");
      X += t.length + 4;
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
      for (let i = 0; i < 4; i++) put(0, i, " ".repeat(W));
      put(1, 0, title, "a");
      const simulation = t("SIMULATION", "SIMULASI");
      put(W - simulation.length - 1, 0, simulation, "d");
      put(
        1,
        2,
        "Outside " +
          num(items.filter(outside).length) +
          "   Inside " +
          num(items.filter((x) => !outside(x)).length) +
          t("   / Search", "   / Cari"),
        "d",
        "search",
      );
      if (panel === 0) cats(0, 4, W, H - 6);
      if (panel === 1) table(0, 4, W, H - 6);
      if (panel === 2) detail(0, 4, W, H - 6);
    } else if (small && panel === 2) detail(0, 4, W, H - 6);
    else if (small) {
      cats(0, 4, 23, H - 6);
      table(23, 4, W - 23, H - 6);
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
    if (mode === "detail" && v) {
      for (let j = 4; j < H - 2; j++) put(0, j, " ".repeat(W));
      detail(phone ? 0 : 3, 4, phone ? W : W - 6, H - 6);
      hints = t(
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
            view +
              "  /  " +
              ids.length +
              " Findings   " +
              (search.value ? t("Search: ", "Cari: ") + search.value : ""))
      ).padEnd(W - 2),
      "s",
      "",
      W - 2,
    );
    if (!mode) {
      let k = 1;
      for (const [key, label] of [
        ...(v ? [["x", t("edit", "ubah")]] : []),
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
              (notice ||
                (search.value
                  ? " / " + search.value
                  : view + " · " + ids.length + " Findings")),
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
      }[mode] || ["View", "Findings", "Detail"][panel];
    const status =
      notice ||
      (mode === "quit"
        ? t("Press Enter to restart.", "Tekan Enter untuk memulai lagi.")
        : panelName + " · " + (v ? v[0] : t("No results", "Tidak ada hasil")));
    if (q("[data-status]").textContent !== status)
      q("[data-status]").textContent = status;
    if (phone && !mode) {
      put(0, H - 1, " ".repeat(W));
      let cursor = 1;
      for (const [key, name] of [
        ["x", t("edit", "ubah")],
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
    if (v)
      onFinding(
        v,
        data.Code.includes(v) ? data.Code.indexOf(v) : 8 + data.Host.indexOf(v),
      );
    q(".toolbar a").hidden = !v;
    screen.setAttribute(
      "aria-label",
      `Zweihander ${productTag} · ` +
        t("Simulation", "Simulasi") +
        " · " +
        panelName +
        " · " +
        (v ? v[0] + " " + v[1] : "—"),
    );
    const fields = dialogText
      ? [[panelName, dialogText]]
      : mode === "quit" || !v
        ? []
        : [
            ["Finding", v[0]],
            ["Severity", v[7]],
            ["Exposure", v[1]],
            [t("Location", "Lokasi"), v[2]],
            [t("Evidence", "Bukti"), v[3]],
            [t("Who has access?", "Siapa yang punya akses?"), v[4]],
            [t("Next step", "Langkah berikutnya"), v[5]],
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
      a = source()[sel],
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
    if (mode === "quit") {
      if (k === "Enter" || k === "restart") reset();
    } else if (k === "Ctrl+C") mode = "quit";
    else if (mode === "help") {
      if (close || k === "?" || k === "Enter") mode = "";
    } else if (mode === "detail") {
      if (close || k === "Enter") mode = "";
      else if (k === "n" || k === "N") sel = ids[shift(p, ids.length)];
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
      panel = 0;
      view = vv[+k.slice(3)];
    } else if (k.startsWith("row")) {
      panel = 1;
      sel = +k.slice(3);
    } else if (k === "q") mode = "quit";
    else if (k === "?") mode = "help";
    else if (k === "f" || k === "e") {
      mode = k === "f" ? "filter" : "export";
      menu = 0;
    } else if (k === "/" || k === "search") {
      mode = "search";
      search.focus();
    } else if (k === "x" && a)
      notice = t("Preview only · ", "Pratinjau · ") + a[2];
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
    else if (["1", "2", "3"].includes(k)) view = vv[+k - 1];
    else if (k === "Tab" || k === "BackTab")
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
      else if (panel === 1 && ids.length) sel = ids[shift(p, ids.length)];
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
          }[b.dataset.key] || b.dataset.key,
        );
      }),
  );
  search.onfocus = () => {
    mode = "search";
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

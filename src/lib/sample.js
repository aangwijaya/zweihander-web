// Synthetic private repository and host behind a cloud firewall.
// Keep source order stable for shared ?finding= links.
export function sampleFindings(t) {
  return [
    {
      name: t(
        "Public variable exposes a secret",
        "Variabel publik memaparkan secret",
      ),
      area: "Code",
      severity: "Critical",
      exposure: "internet",
      confidence: "High",
      category: "Client exposure",
      location: ".env.production:8",
      evidence: "FAKE…(24)",
      access: t(
        "Anyone can download the app's JavaScript and read this secret.",
        "Siapa pun bisa mengunduh JavaScript aplikasi dan membaca secret ini.",
      ),
      next: t(
        "Rotate the secret and move its use to the server.",
        "Rotasi secret dan pindahkan penggunaannya ke server.",
      ),
    },
    {
      name: t("Published source map", "Source map dipublikasikan"),
      area: "Code",
      severity: "Low",
      exposure: "internet",
      confidence: "High",
      category: "Config",
      location: "next.config.js:4",
      evidence: "productionBrowserSourceMaps: true",
      access: t(
        "Anyone can download the published source map and inspect the original code.",
        "Siapa pun bisa mengunduh source map publik dan melihat kode asli.",
      ),
      next: t(
        "Remove source maps from public builds.",
        "Hapus source map dari build publik.",
      ),
    },
    {
      name: t("Debug mode in production", "Mode debug di produksi"),
      area: "Code",
      severity: "Medium",
      exposure: "internet",
      confidence: "Medium",
      category: "Config",
      location: "settings.py:12",
      evidence: "DEBUG = True",
      access: t(
        "Visitors may see diagnostic details when the app fails.",
        "Pengunjung bisa melihat detail diagnostik saat aplikasi gagal.",
      ),
      next: t(
        "Disable debug mode in production.",
        "Matikan mode debug di produksi.",
      ),
    },
    {
      name: t("Default database password", "Kata sandi bawaan basis data"),
      area: "Code",
      severity: "High",
      exposure: "internet",
      confidence: "Medium",
      category: "Config",
      location: "docker-compose.yml:5",
      evidence: "…(8)",
      access: t(
        "Anyone who reaches the database can try this well-known password.",
        "Siapa pun yang bisa menjangkau basis data dapat mencoba kata sandi bawaan ini.",
      ),
      next: t(
        "Set a strong password outside the repository.",
        "Gunakan kata sandi kuat yang disimpan di luar repo.",
      ),
    },
    {
      name: t("Committed .env file", "Berkas .env masuk ke repo"),
      area: "Code",
      severity: "High",
      exposure: "repo",
      confidence: "High",
      category: "Secrets",
      location: "config/.env:3",
      evidence: "FAKE…(24)",
      access: t(
        "Anyone who can read this private repo can see the secret in the file.",
        "Siapa pun yang bisa membaca repo privat ini dapat melihat secret dalam berkas.",
      ),
      next: t(
        "Rotate the secret and stop tracking the file.",
        "Rotasi secret dan keluarkan berkas dari kontrol versi.",
      ),
    },
    {
      name: t("Token in MCP config", "Token di konfigurasi MCP"),
      area: "Code",
      severity: "High",
      exposure: "repo",
      confidence: "Medium",
      category: "AI leak",
      location: ".mcp.json:12",
      evidence: "Bear…(31)",
      access: t(
        "Anyone who can read the repo can see the MCP token.",
        "Siapa pun yang bisa membaca repo dapat melihat token MCP.",
      ),
      next: t(
        "Rotate the token and store it outside the repository.",
        "Rotasi token dan simpan di luar repo.",
      ),
    },
    {
      name: t("Download runs on project open", "Unduhan saat proyek dibuka"),
      area: "Code",
      severity: "High",
      exposure: "repo",
      confidence: "High",
      category: "AI leak",
      location: ".vscode/tasks.json:16",
      evidence: 'task "setup"',
      access: t(
        "A contributor can change what runs when this folder is opened in a trusted editor.",
        "Kontributor bisa mengubah tugas yang berjalan saat folder dibuka di editor tepercaya.",
      ),
      next: t("Remove the automatic task.", "Hapus tugas otomatis itu."),
    },
    {
      name: t("Unsafe model output", "Output model tidak aman"),
      area: "Code",
      severity: "High",
      exposure: "content",
      confidence: "Low",
      category: "LLM App",
      location: "src/render.ts:42",
      evidence: ".innerHTML = r.output_text",
      access: t(
        "Untrusted content can influence model output rendered as HTML.",
        "Konten tak tepercaya bisa memengaruhi output model yang ditampilkan sebagai HTML.",
      ),
      next: t(
        "Render as text or sanitize the HTML first.",
        "Tampilkan sebagai teks atau sanitasi HTML terlebih dahulu.",
      ),
    },
    {
      name: t("Redis on the network", "Redis di jaringan"),
      area: "Host",
      severity: "High",
      exposure: "network",
      confidence: "High",
      category: "Network",
      location: "",
      evidence: "tcp 0.0.0.0:6379 (Redis)",
      access: t(
        "Clients on the network can reach the Redis port.",
        "Klien di jaringan dapat menjangkau port Redis.",
      ),
      next: t(
        "Restrict Redis access to required clients.",
        "Batasi akses Redis ke klien yang memerlukannya.",
      ),
    },
    {
      name: t("PostgreSQL on the network", "PostgreSQL di jaringan"),
      area: "Host",
      severity: "High",
      exposure: "network",
      confidence: "High",
      category: "Network",
      location: "",
      evidence: "tcp 0.0.0.0:5432 (PostgreSQL)",
      access: t(
        "Clients on the network can reach PostgreSQL. Reading data still requires access.",
        "Klien di jaringan bisa menjangkau PostgreSQL. Membaca data tetap memerlukan izin.",
      ),
      next: t(
        "Limit database connections to trusted clients.",
        "Batasi koneksi basis data ke klien tepercaya.",
      ),
    },
    {
      name: t("Admin port exposed", "Port admin terbuka"),
      area: "Host",
      severity: "Medium",
      exposure: "network",
      confidence: "Low",
      category: "Network",
      location: "",
      evidence: "tcp 0.0.0.0:9000 (Portainer)",
      access: t(
        "The port matches Portainer. The program behind it could not be identified.",
        "Port ini cocok dengan Portainer. Program yang memakainya belum teridentifikasi.",
      ),
      next: t(
        "Check what listens there and limit access.",
        "Periksa layanan pada port itu dan batasi aksesnya.",
      ),
    },
    {
      name: t("SSH password login", "Login SSH dengan kata sandi"),
      area: "Host",
      severity: "Medium",
      exposure: "network",
      confidence: "High",
      category: "SSH",
      location: "",
      evidence: "PasswordAuthentication: built-in default yes",
      access: t(
        "Network clients can attempt SSH password login.",
        "Klien di jaringan bisa mencoba masuk ke SSH dengan kata sandi.",
      ),
      next: t(
        "Verify key access before disabling password login.",
        "Pastikan akses lewat kunci berfungsi sebelum menonaktifkan login kata sandi.",
      ),
    },
    {
      name: t("Readable .env file", "Berkas .env bisa dibaca"),
      area: "Host",
      severity: "High",
      exposure: "local",
      confidence: "High",
      category: "Deploy",
      location: "",
      evidence: "/srv/app/.env: mode 0644 is readable by other",
      access: t(
        "Other local users can read the app's environment file.",
        "Pengguna lokal lain dapat membaca berkas lingkungan aplikasi.",
      ),
      next: t(
        "Limit read access to the service account.",
        "Batasi akses baca ke akun layanan.",
      ),
    },
    {
      name: t("App running as root", "Aplikasi berjalan sebagai root"),
      area: "Host",
      severity: "High",
      exposure: "network",
      confidence: "High",
      category: "Deploy",
      location: "",
      evidence: "tcp 0.0.0.0:3000: Node application process runs as root",
      access: t(
        "Network clients reach an application that runs with root privileges.",
        "Klien di jaringan dapat menjangkau aplikasi yang berjalan dengan hak root.",
      ),
      next: t(
        "Run the application as a dedicated unprivileged user.",
        "Jalankan aplikasi dengan akun khusus tanpa hak root.",
      ),
    },
    {
      name: t("Readable private key", "Kunci privat bisa dibaca"),
      area: "Host",
      severity: "High",
      exposure: "local",
      confidence: "High",
      category: "Deploy",
      location: "",
      evidence: "/srv/app/deploy.key: mode 0644 is readable by other",
      access: t(
        "Other local users can read the deployment key.",
        "Pengguna lokal lain bisa membaca kunci deployment.",
      ),
      next: t(
        "Restrict file permissions and rotate the key.",
        "Batasi izin berkas dan rotasi kunci.",
      ),
    },
    {
      name: t("Writable file in /etc", "Berkas di /etc bisa ditulis"),
      area: "Host",
      severity: "High",
      exposure: "local",
      confidence: "High",
      category: "Filesystem",
      location: "",
      evidence: "/etc/example.d/app.conf: mode 0666 is world-writable",
      access: t(
        "Any local user can modify this configuration file.",
        "Semua pengguna lokal dapat mengubah berkas konfigurasi ini.",
      ),
      next: t(
        "Check ownership and restrict write access.",
        "Periksa kepemilikan dan batasi akses tulis.",
      ),
    },
  ].map((row, index) => ({ ...row, index }));
}
export const outside = (row) =>
  ["repo", "internet", "content"].includes(row.exposure);
export function totals(items, side) {
  const rows = items.filter((row) => outside(row) === (side === "Outside"));
  return ["Critical", "High", "Medium", "Low"].map(
    (level) => rows.filter((row) => row.severity === level).length,
  );
}
export function samplePath(t) {
  return {
    name: t(
      "Database login in repo opens the database",
      "Kredensial di repo membuka akses basis data",
    ),
    score: 60,
    confidence: "Low",
    fields: [
      [
        t("Attacker", "Penyerang"),
        t(
          "Anyone who can read the repository and reach the exposed database port.",
          "Siapa pun yang bisa membaca repo dan menjangkau port basis data.",
        ),
      ],
      [
        "T1552.001",
        t(
          "Read the default password in the repository.",
          "Baca kata sandi bawaan di repo.",
        ),
      ],
      [
        "T1133",
        t(
          "Connect to the database from the network.",
          "Hubungkan ke basis data dari jaringan.",
        ),
      ],
      ["T1213.006", t("Read the data.", "Baca data.")],
      [
        "Assumption",
        t("This repo runs on this host.", "Repo ini berjalan di host ini."),
      ],
      [
        t("Impact", "Dampak"),
        t(
          "The attacker can read and change everything in the database.",
          "Penyerang bisa membaca dan mengubah semua data di basis data.",
        ),
      ],
      [
        t("Break here", "Putus di sini"),
        t(
          "Close the database port, then replace the password with one from a secret store.",
          "Tutup port basis data, lalu ganti kata sandi dengan yang baru dari penyimpanan secret.",
        ),
      ],
      [
        t("Note", "Catatan"),
        t(
          "This path is inferred from Findings. It does not prove an attack occurred.",
          "Jalur ini disimpulkan dari Finding dan bukan bukti terjadinya serangan.",
        ),
      ],
    ],
  };
}

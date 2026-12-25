# Changelog

Satu bagian per merge ke `main`, dengan tanggal dan poin singkat. Yang terbaru di atas.
Selama situs belum memiliki tag rilis, ID commit menandai versi situs. Nomor versi Zweihander mengikuti rilis CLI.

## Unreleased
- Getting Started menampilkan perintah instalasi satu baris untuk Linux dan Windows dalam bahasa Inggris dan Indonesia.
- Sinkronkan demo TUI, dokumentasi, perintah Cargo, dan tautan rilis ke Zweihander v0.2.6.

## 89ab2bc
2026-12-25
- Sinkronkan versi demo TUI, dokumentasi, perintah instalasi, dan tautan rilis ke Zweihander v0.2.5.
- Tambahkan panduan dan unduhan Windows x86_64 dalam dua bahasa. Versi native mendukung Code, sementara Coding Agents dan Host dijalankan melalui WSL.

## 521eb1f
2026-12-23
- Beranda memakai desain Museum dengan judul serif dan sorot cahaya hangat. Animasi pembuka First Light tetap berjalan sekali. Pedang dan latar tidak lagi mengikuti kursor.
- Pratinjau tautan beranda dan dokumentasi memakai gambar Museum dalam bahasa Inggris dan Indonesia.
- Versi pada demo TUI, dokumentasi, perintah instalasi, dan tautan rilis mengikuti Zweihander v0.2.3.
- Demo TUI menyesuaikan jumlah baris dengan tinggi layar agar delapan tombol tetap terlihat di ponsel kecil. Teks petunjuk pencarian kini lebih kontras.
- Bantuan dan petunjuk navigasi mengikuti bahasa situs. Pembaca layar dapat membacakan ringkasan Finding yang dipilih.
- Saat pengguna berpindah antar-Finding, demo hanya memperbarui baris yang berubah.

## a6adae9
2026-12-20
- Di ponsel, gagang Ash Grey kini memakai enam lilitan kulit yang lebih renggang. Pantulan baja tetap terang dan bilah tetap tanpa goresan.

## 684771e
2026-12-20
- First Light + Still Nave menggantikan Soul Manifestation. Pedang sudah tertancap saat Overview dibuka. Sorot cahaya menguat selama 2,1 detik dan tidak diulang saat kembali dari Areas.
- Di desktop, gagang pedang memakai lilitan kulit Ash Grey dengan sedikit bekas pemakaian. Di ponsel, detail pedang tetap sederhana agar pantulan bilah dan pembatas merah terlihat jelas.
- Pratinjau tautan berbahasa Inggris dan Indonesia kini menampilkan pedang dan latar Nave terbaru.

## a60b631
2026-12-20
- Overview kini memakai latar Nave dengan pilar samar, lantai batu, dan retakan yang bercabang dari titik pedang menancap.
- Kabut melintas di depan dan belakang pedang. Tepi kabut memudar lebih bertahap agar menyatu dengan lantai di layar ponsel.
- Nama Zweihander di bilah navigasi kini tampil tanpa ikon. Panah pada tautan “Explore the audit” berwarna merah.

## 07b113f
2026-12-20
- Overview kini menampilkan judul, pedang, dan deskripsi dalam satu kolom dengan sorotan cahaya di tengah. Ukuran pedang dan animasi pembuka tetap sama.
- Areas, Exposure, dan Getting Started mengikuti susunan vertikal dengan jarak yang menyesuaikan tinggi layar. Transisi dua arah, jalur titik merah, dan susunan panel demo TUI tetap dipertahankan.

## 95100d2
2026-12-19
- Konfigurasi Wrangler mendukung pratinjau deployment di CI.
- Beranda dan dokumentasi kini menyertakan pratinjau tautan untuk WhatsApp dan media sosial dalam bahasa Inggris dan Indonesia.
- Beranda memperjelas cakupan audit Code, Coding Agents, dan server Linux serta menjelaskan bahwa audit berjalan tanpa unggahan dan tanpa lalu lintas jaringan secara default.
- Simulasi TUI, dokumentasi, tautan unduhan, dan perintah instalasi menggunakan satu versi rilis Zweihander yang diverifikasi melalui GitHub.

## b99b299
2026-12-19
- Konfigurasi Wrangler mengarahkan deployment situs statis ke Worker zweihander.

## 3f82fd7
2026-12-19
- Pembuka: Soul Manifestation menggantikan Guardian dan Exposure Map. Partikel abu membentuk pedang di bawah sorot cahaya, lalu pedang menancap dan pelindung gagangnya menyala merah
- Transisi: cahaya mengalir dari kedua ujung pelindung gagang ke bilah. Warna perak kembali mengikuti titik merah, dan arah ekor cahaya berbalik saat pengguna menggulir kembali
- Fractured Stone dan Ashen Trail: retakan tanah menyala saat cahaya mencapai ujung pedang. Jejak bara mengikuti titik merah hingga bagian instalasi

## 1792238
2026-12-19
- Situs SvelteKit dalam bahasa Inggris dan Indonesia dengan tur lima bagian dan dokumentasi
- Tampilan: animasi Guardian, segel Mandorla, dan simpul Exposure Map yang merespons gerakan kursor
- Simulasi TUI: contoh Finding untuk Code dan Host, pencarian, filter, navigasi papan ketik, dan kontrol sentuh. Bagian Exposure mengikuti Finding yang dipilih
- Instalasi: tautan ke rilis Linux, perintah Cargo yang bisa disalin, dan tautan ke pemindai di browser

## 0b3fc28
2026-12-18
- Inisialisasi repositori `zweihander-web` dan README

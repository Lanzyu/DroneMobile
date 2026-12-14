# Project memory

## Product intent & audience

- AeroMed Logistik: aplikasi mobile-first pengiriman obat via drone untuk tenaga medis/petugas posko di daerah sulit dijangkau (hutan/blank spot).
- Audiens: dua peran pengguna — Tenaga Medis dan Penerima.
- Seluruh UI dan alur wajib 100% berbahasa Indonesia.
- Fokus: menghidupkan fungsionalitas interaktif dan simulasi data real-time tanpa mengubah desain visual yang sudah ada (mengacu pada desain Figma).

## Brand personality & voice

- Tone operasional, tegas, dan teknis namun ramah; bahasa Indonesia baku untuk label, notifikasi, dan status misi.
- Nuansa misi kritis/logistik darurat medis (drone, telemetri, bukti serah terima).

## Visual design & UX direction

- Mobile app layout dengan bottom navigation 5 tab: Dashboard, Order, Live, Handover, Riwayat; tab aktif ditandai jelas.
- Alur penuh: Login/Registrasi/Reset sandi (OTP 6 digit simulasi) → Dashboard → Order → Live Tracking → Handover → Riwayat.
- Komponen kunci: form login/registrasi, toggle Cold-Chain (2°C–8°C), slider berat 0.1–20 kg, switch mode jaringan (4G LTE / Satelit IoT), kartu telemetri, kamera FPV AI dengan kotak target pendaratan, kontrol winch dengan animasi tali 0–15 m, kartu bukti foto AI, modal detail riwayat.
- Umpan balik interaktif: notifikasi sukses/gagal, animasi gelombang suara interkom, transisi halus antar-tab.
- Tidak boleh ada tombol mati, placeholder kosong, atau console error.

## Decisions, constraints & rationale

- Stack: Vite + React (JSX/TSX), Tailwind, lucide-react; modul via alias `@/` (detail global ada di `.bolt/prompt`).
- State via React State/Context + localStorage; tidak ada backend — semua data (akun, misi aktif, riwayat, mode jaringan, status login) persisten di localStorage.
- Login menerima akun demo atau email/sandi apa pun yang diisi (tidak ada validasi kredensial nyata). Tidak menyimpan kata sandi mentah yang sensitif pun di memori proyek.
- Auto-pemilihan armada: berat ≤ 1,5 kg → Platform A Electric VTOL Fixed-Wing (radius 20 km); > 1,5 kg–20 kg → Platform B Heavy-Lift X8 Coaxial (radius 10 km).
- Simulasi telemetri: setInterval 2 detik saat misi aktif; fase Lepas Landas → Jelajah → Pemindaian AI → Hover Titik Antar; suhu box DS18B20 fluktuatif 3,8–4,5°C; 4 sensor obstacle (depan/kanan/kiri/bawah) berstatus Aman; ETA & koordinat drone berkurang/berubah dinamis.
- Tombol pintasan "Lanjut ke Serah Terima" muncul saat fase titik antar; Handover: winch turun 0–15 m, bukti foto AI (stempel waktu, koordinat GPS, suhu terakhir), konfirmasi RTL menutup misi → pindah ke Riwayat.
- Riwayat: pencarian, filter status (Semua, Selesai, Tersinkron Offline), modal detail dengan bukti foto & catatan suhu.
- Logout dan ubah sandi berfungsi dari halaman Pengaturan Akun (akses via ikon profil header kanan atas).
- Build, type-check, dan lint dipastikan bersih tanpa error.

## Open questions & assumptions

- Bukti foto AI adalah pratinjau simulasi (bukan gambar asli/kamera nyata).
- OTP reset sandi hanya simulasi lokal (tidak dikirim via email/SMS).
- Mode Satelit IoT saat ini hanya switch tersimpan; belum ada perbedaan perilaku telemetri antar mode jaringan.
- Sinkronisasi offline ("Tersinkron Offline") baru sebagai status filter, belum ada logika sinkronisasi nyata.
- Interkom hanya simulasi UI (animasi gelombang + status), belum ada audio nyata.
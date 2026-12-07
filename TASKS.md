# Peta Jalan & Checklist Pengerjaan (`TASKS.md`)

Daftar task bertahap berdasarkan [PRD.md](./PRD.md) dan [TECH_SPEC.md](./TECH_SPEC.md). Setiap item dirancang agar dapat diselesaikan dan diuji langsung di browser dalam 1–2 kali prompt.

---

## Fase 1: Setup & Struktur Dasar
- [x] **Task 1.1:** Inisialisasi proyek Next.js (App Router + TypeScript + Tailwind CSS) dan pasang dependensi inti (`@supabase/supabase-js`, `recharts`, `leaflet`, `react-leaflet`, `@types/leaflet`, `papaparse`, `xlsx`).
- [x] **Task 1.2:** Buat struktur folder `src/components/`, `src/lib/`, `src/context/`, `src/types/` serta definisikan interface TypeScript di `src/types/waste.ts`.
- [x] **Task 1.3:** Buat layout global (`src/app/layout.tsx`) dengan *Navbar* responsif dan halaman placeholder untuk rute `/`, `/analisis`, `/upload`, `/metodologi`, `/login`, dan `/admin`.

---

## Fase 2: Tampilan UI & Dummy Data
- [x] **Task 2.1:** Siapkan file dummy data lokal (`src/data/dummyWasteData.ts`) berisi sampel data 10 kab/kota Kaltim (2 tahun) dan buat `DatasetContext.tsx` untuk mengelola tahun aktif.
- [x] **Task 2.2:** Bangun komponen **KPI Cards** dan **Filter Tahun** di halaman Dashboard (`/`) menggunakan dummy data.
- [x] **Task 2.3:** Bangun komponen **IndicatorBarChart** (Dashboard `/`) dan **ScatterClusterChart** + **PerformanceTable** (halaman `/analisis`) menggunakan Recharts dan dummy data.
- [x] **Task 2.4:** Siapkan file GeoJSON 10 kab/kota Kaltim di `public/geojson/kaltim-10-kabkota.geojson` dan integrasikan komponen **KaltimMap** (`react-leaflet`) ke halaman `/` lengkap dengan pewarnaan klaster dan *tooltip*.
- [x] **Task 2.5:** Lengkapi halaman `/metodologi` dengan penjelasan 3 indikator sampah, cara kerja K-Means ($K=2$), dan interpretasi `Cluster 0` (Prioritas Tinggi) vs `Cluster 1` (Prioritas Rendah).

---

## Fase 3: Database & CRUD/Query Inti
- [x] **Task 3.1:** Simpan file `supabase/schema.sql` dan konfigurasi `src/lib/supabase.ts` menggunakan environment variable di `.env.local` (user menjalankan SQL & seed 60 baris data 2019–2024 di Supabase).
- [x] **Task 3.2:** Hubungkan `DatasetContext.tsx` ke Supabase (`v_waste_performances`) untuk menggantikan dummy data dengan data asli 2019–2024 secara dinamis berdasarkan filter tahun.
- [x] **Task 3.3:** Implementasikan fungsi algoritma K-Means ($K=2$) di `src/lib/kmeans.ts` (normalisasi fitur, iterasi centroid, jarak Euclidean, dan pelabelan otomatis `Cluster 0`/`1`).
- [x] **Task 3.4:** Bangun halaman `/upload` dengan `fileParser.ts` (`papaparse` & `xlsx`), pratinjau data, unduh template CSV (`public/templates/template-kinerja-sampah.csv`), eksekusi K-Means ke state sesi, dan tombol **Reset ke Data Bawaan**.

---

## Fase 4: Validasi, Auth, & Polishing
- [x] **Task 4.1:** Perketat validasi unggahan CSV/Excel di `/upload` (cek kelengkapan kolom wajib, tipe numerik, jumlah baris minimal, dan tampilkan pesan error yang jelas per baris).
- [x] **Task 4.2:** Implementasikan halaman `/login` menggunakan Supabase Auth (Email & Password) dan proteksi akses rute `/admin`.
- [x] **Task 4.3:** Bangun halaman `/admin` untuk fitur CRUD data kinerja tahunan (tambah/edit/hapus baris ke tabel `waste_performances` Supabase).
- [x] **Task 4.4:** *Polishing* UI/UX: tambahkan *loading skeleton*, *empty state*, responsivitas mobile untuk peta & tabel, serta uji `npm run build` bebas error TypeScript.

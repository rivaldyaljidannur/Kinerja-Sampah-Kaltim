# Technical Specification (`TECH_SPEC.md`)
## Aplikasi Pemantauan & Klasterisasi Kinerja Pengelolaan Sampah Provinsi Kalimantan Timur

Dokumen ini merinci arsitektur teknis, struktur direktori, skema database, dan kontrak rute/API untuk implementasi MVP sesuai [PRD.md](./PRD.md).

---

## 1. Tech Stack

Dipilih untuk stabilitas, kecepatan pengembangan *solo developer*, dan minim dependensi:

| Lapisan | Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Framework & Routing** | **Next.js (App Router, TypeScript)** | Satu proyek untuk UI, routing halaman, dan API route bila dibutuhkan. |
| **Styling** | **Tailwind CSS** | Utilitas CSS cepat, ringan, tanpa *overhead* library UI berat. |
| **Database & Auth** | **Supabase (PostgreSQL + Auth)** | Managed PostgreSQL dengan REST API instan (`@supabase/supabase-js`) dan autentikasi admin bawaan. |
| **Peta Interaktif** | **Leaflet (`react-leaflet`) + GeoJSON** | Gratis tanpa API key berbayar, ringan untuk poligon 10 kab/kota Kaltim. |
| **Visualisasi Grafik** | **Recharts** | Deklaratif dan cocok untuk *Bar Chart* serta *Scatter Plot* klasterisasi. |
| **Parser File** | **`papaparse` (CSV) & `xlsx` (Excel)** | Validasi dan *parsing* data unggahan langsung di *client-side*. |
| **Algoritma K-Means** | **Pure TypeScript ($K=2$)** | Data 10 baris × 3 fitur diproses di browser (<1 ms) tanpa backend Python terpisah. |
| **Deployment** | **Vercel** | Integrasi langsung dengan Next.js dan environment variable Supabase. |

---

## 2. Struktur Folder Proyek

```text
kinerja-sampah-kaltim/
├── public/
│   ├── geojson/
│   │   └── kaltim-10-kabkota.geojson    # Poligon batas geografis 10 kab/kota Kaltim
│   └── templates/
│       └── template-kinerja-sampah.csv  # Template CSV standar untuk fitur upload
├── supabase/
│   └── schema.sql                       # DDL skema tabel, view, index, RLS, & seed regencies
├── src/
│   ├── app/
│   │   ├── layout.tsx                   # Root layout, font, dan Navbar global
│   │   ├── page.tsx                     # Rute "/" (Dashboard Utama)
│   │   ├── analisis/page.tsx            # Rute "/analisis" (Detail Klaster & Tabel)
│   │   ├── upload/page.tsx              # Rute "/upload" (Unggah CSV/Excel & K-Means)
│   │   ├── metodologi/page.tsx          # Rute "/metodologi" (Penjelasan Indikator & K-Means)
│   │   ├── login/page.tsx               # Rute "/login" (Login Admin Supabase Auth)
│   │   └── admin/page.tsx               # Rute "/admin" (Kelola Data Tahunan Terproteksi)
│   ├── components/
│   │   ├── layout/                      # Navbar, Footer, FilterTahun
│   │   ├── dashboard/                   # KpiCards, KaltimMap, ClusterBadge
│   │   ├── charts/                      # ScatterClusterChart, IndicatorBarChart
│   │   ├── table/                       # PerformanceTable
│   │   └── upload/                      # FileDropzone, ValidationPreview
│   ├── context/
│   │   └── DatasetContext.tsx           # State aktif (data bawaan Supabase vs data upload sesi)
│   ├── lib/
│   │   ├── kmeans.ts                    # Normalisasi Min-Max/Z-Score & K-Means (K=2)
│   │   ├── fileParser.ts                # Parser & validator kolom CSV/Excel
│   │   └── supabase.ts                  # Inisialisasi client Supabase (browser & server)
│   └── types/
│       └── waste.ts                     # TypeScript interfaces (Regency, WastePerformance, ClusterResult)
├── .env.local                           # NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY
├── package.json
└── tailwind.config.ts
```

---

## 3. Skema Database (Supabase / PostgreSQL)

### 3.1 Tabel `regencies` (Master 10 Kab/Kota Kaltim)
| Kolom | Tipe Data | Constraint / Keterangan |
| :--- | :--- | :--- |
| `id` | `serial` | **Primary Key** |
| `province` | `varchar(100)` | `NOT NULL`, default `'Kalimantan Timur'` |
| `name` | `varchar(100)` | `NOT NULL`, `UNIQUE` (mis. `'Kab. Paser'`, `'Kota Balikpapan'`) |
| `type` | `varchar(20)` | `NOT NULL`, `CHECK (type IN ('Kabupaten', 'Kota'))` |
| `region_code` | `varchar(10)` | `UNIQUE` (opsional, pencocokan kode GeoJSON) |

### 3.2 Tabel `waste_performances` (Data Kinerja & Hasil Klaster 2019–2024)
| Kolom | Tipe Data | Constraint / Keterangan |
| :--- | :--- | :--- |
| `id` | `uuid` | **Primary Key**, default `gen_random_uuid()` |
| `regency_id` | `integer` | **Foreign Key** → `regencies(id) ON DELETE CASCADE` |
| `year` | `smallint` | `NOT NULL`, `CHECK (year BETWEEN 2000 AND 2100)` |
| `timbulan_sampah` | `numeric(16,2)` | `NOT NULL` — (A) ton/tahun |
| `pengurangan_sampah` | `numeric(18,10)` | `NOT NULL` — (B) ton/tahun |
| `persen_pengurangan` | `numeric(18,12)` | `NOT NULL` — (B/A) % |
| `penanganan_sampah` | `numeric(16,2)` | `NOT NULL` — (C) ton/tahun |
| `persen_penanganan` | `numeric(10,4)` | `NOT NULL` — (C/A) % |
| `sampah_terkelola` | `numeric(16,2)` | `NOT NULL` — (B+C) ton/tahun |
| `persen_terkelola` | `numeric(10,4)` | `NOT NULL` — (B+C)/A % |
| `cluster` | `smallint` | `NOT NULL`, `CHECK (cluster IN (0, 1))` |
| `prioritas` | `varchar(30)` | `NOT NULL`, `CHECK (prioritas IN ('Prioritas Tinggi', 'Prioritas Rendah'))` |
| `created_at` | `timestamptz` | `NOT NULL`, default `NOW()` |

* **Unique Constraint:** `UNIQUE (regency_id, year)`
* **Relasi:** `regencies (1) ────< (N) waste_performances`
* **View Gabungan (`v_waste_performances`):** Menggabungkan `waste_performances` dan `regencies` agar frontend cukup melakukan query ke satu sumber data.
* **Kebijakan RLS:** Akses `SELECT` terbuka untuk `anon` dan `authenticated`; akses `INSERT`/`UPDATE`/`DELETE` hanya untuk `authenticated` (Admin).

---

## 4. Daftar Rute & Kontrak Data / API

### 4.1 Daftar Rute Halaman Web
| Rute | Akses | Fungsi |
| :--- | :--- | :--- |
| `/` | Publik | Dashboard Utama: KPI cards, filter tahun, peta interaktif 10 kab/kota, grafik ringkasan. |
| `/analisis` | Publik | Detail Klasterisasi: *scatter plot*, titik *centroid*, dan tabel lengkap 10 kab/kota. |
| `/upload` | Publik | Unggah CSV/Excel, validasi kolom, unduh template, dan eksekusi K-Means ($K=2$) di sesi browser. |
| `/metodologi` | Publik | Penjelasan 3 indikator sampah, langkah algoritma K-Means ($K=2$), dan referensi SIPSN. |
| `/login` | Publik | Form login Admin menggunakan Supabase Auth (Email & Password). |
| `/admin` | Terproteksi | Manajemen CRUD data kinerja tahunan ke database Supabase. |

### 4.2 Kontrak Data / API (Supabase PostgREST & Auth)
Aplikasi memanfaatkan Supabase Client SDK langsung (tanpa perlu duplikasi REST API kustom), dengan kontrak berikut:

1. **Ambil Data Kinerja per Tahun (Publik)**
   * **Operasi:** `GET` via `supabase.from('v_waste_performances').select('*').eq('tahun', year)`
   * **Response (`200 OK`):** Array berisi 10 objek (`id`, `province`, `regency_id`, `kabupaten_kota`, `tipe_wilayah`, `tahun`, `timbulan_sampah`, `pengurangan_sampah`, `persen_pengurangan`, `penanganan_sampah`, `persen_penanganan`, `sampah_terkelola`, `persen_terkelola`, `cluster`, `prioritas`).

2. **Ambil Daftar Tahun Tersedia (Publik)**
   * **Operasi:** `GET` via `supabase.from('waste_performances').select('year')` (diambil nilai unik terurut menurun).
   * **Response (`200 OK`):** Array angka tahun (mis. `[2024, 2023, 2022, 2021, 2020, 2019]`).

3. **Simpan / Perbarui Data Kinerja (Admin Terautentikasi)**
   * **Operasi:** `POST` / `UPSERT` via `supabase.from('waste_performances').upsert(payload, { onConflict: 'regency_id,year' })`
   * **Payload:** Objek/array data indikator + hasil `cluster` (`0` | `1`) + `prioritas`.
   * **Response (`200/201`):** Data tersimpan atau error validasi (`401` jika belum login, `400` jika constraint gagal).

4. **Hapus Data Kinerja (Admin Terautentikasi)**
   * **Operasi:** `DELETE` via `supabase.from('waste_performances').delete().eq('id', id)`
   * **Response (`200/204`):** Konfirmasi penghapusan berhasil.

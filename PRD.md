# Product Requirements Document (PRD)
## Aplikasi Pemantauan & Klasterisasi Kinerja Pengelolaan Sampah Provinsi Kalimantan Timur

**Versi:** 1.0 (MVP)  
**Cakupan Wilayah:** 10 Kabupaten/Kota di Provinsi Kalimantan Timur  
**Metode Analisis:** Algoritma K-Means Clustering ($K = 2$)

---

## 1. Masalah yang Diselesaikan & Target Pengguna

### 1.1 Masalah yang Diselesaikan
* Data kinerja pengelolaan sampah 10 kabupaten/kota di Kalimantan Timur umumnya tersebar dalam tabel mentah atau spreadsheet (misalnya dari SIPSN KLHK), sehingga sulit melihat pola kesenjangan kinerja antarwilayah secara cepat.
* Pengelompokan wilayah berkinerja baik dan wilayah yang memerlukan perhatian khusus masih sering dilakukan secara manual/subjektif tanpa pengelompokan berbasis data (*data-driven*).

### 1.2 Target Pengguna
* **Dinas Lingkungan Hidup (DLH) Provinsi & Kabupaten/Kota:** Untuk memantau capaian wilayah, membandingkan performa antardaerah, dan menentukan prioritas intervensi/pembinaan.
* **Peneliti, Akademisi, & Publik:** Untuk mengakses visualisasi data dan hasil klasterisasi kinerja pengelolaan sampah di Kalimantan Timur secara terbuka tanpa perlu login.

---

## 2. Fitur Inti MVP (5 Fitur Utama)

1. **Data Bawaan & Upload CSV/Excel (Format Standar/SIPSN)**
   * Aplikasi langsung menampilkan data bawaan (*default dataset*) 10 kabupaten/kota di Kaltim saat pertama kali dibuka.
   * Pengguna dapat mengunggah file `.csv` atau `.xlsx` berisi data baru/tahun tertentu untuk dianalisis langsung dalam sesi tanpa memerlukan akun/login.

2. **Klasterisasi K-Means ($K = 2$) Otomatis**
   * Mengelompokkan 10 kabupaten/kota menjadi 2 klaster: **Kinerja Tinggi** dan **Kinerja Rendah**.
   * Menggunakan 3 indikator standar: **Timbulan Sampah**, **Pengurangan Sampah**, dan **Penanganan Sampah**.
   * Proses mencakup normalisasi fitur sebelum perhitungan jarak Euclidean serta pelabelan klaster otomatis berdasarkan nilai rata-rata pengurangan dan penanganan sampah.

3. **Peta Interaktif 10 Kabupaten/Kota Kalimantan Timur**
   * Peta *choropleth* untuk 10 wilayah: Kota Balikpapan, Kota Samarinda, Kota Bontang, Kab. Kutai Kartanegara, Kab. Kutai Timur, Kab. Kutai Barat, Kab. Berau, Kab. Paser, Kab. Penajam Paser Utara, dan Kab. Mahakam Ulu.
   * Pewarnaan wilayah sesuai hasil klaster (misalnya Hijau = Kinerja Tinggi, Merah/Oranye = Kinerja Rendah) dengan *tooltip* atau panel detail saat wilayah di-*hover* atau diklik.

4. **Grafik & Tabel Hasil Klasterisasi**
   * **Grafik:** *Scatter plot* distribusi klaster (beserta titik *centroid*) dan *bar chart* perbandingan 3 indikator antar kabupaten/kota.
   * **Tabel:** Daftar 10 kabupaten/kota beserta nilai masing-masing indikator dan label klasternya, dilengkapi fitur pengurutan (*sort*) dan pencarian.

5. **Ringkasan KPI & Filter Periode/Tahun**
   * Kartu ringkasan di bagian atas dashboard: total timbulan sampah Kaltim, rata-rata persentase pengurangan & penanganan, serta jumlah kabupaten/kota pada masing-masing klaster.
   * *Dropdown* pemilih tahun untuk beralih antar periode data yang tersedia.

---

## 3. Alur Pengguna (*User Flow*)

```text
[Buka Web]
   │
   ▼
[Dashboard Utama terbuka langsung dengan Data Bawaan Kaltim]
   │
   ├──► (Opsi A: Eksplorasi Data Bawaan)
   │       └─► Pilih Tahun ─► Lihat KPI, Peta Kaltim, Grafik, & Tabel
   │       └─► Klik/Hover wilayah di Peta ─► Lihat detail 3 indikator & klaster kab/kota
   │
   └──► (Opsi B: Analisis Data Sendiri)
           └─► Klik "Upload Data" ─► Unggah file CSV/Excel
           └─► Sistem validasi kolom (Kab/Kota, Timbulan, Pengurangan, Penanganan)
           └─► Klik "Proses K-Means" ─► Sistem hitung ulang klaster (K=2)
           └─► Peta, Grafik, KPI, & Tabel otomatis terbarui dengan data baru
   │
   ▼
[Selesai] (Pengguna dapat mereset kembali ke data bawaan kapan saja)
```

---

## 4. Struktur Halaman / Rute

Karena aplikasi bersifat publik tanpa login, struktur rute dibuat minimal dan langsung ke fungsi utama:

| Rute | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/` | **Dashboard Utama** | Menampilkan ringkasan KPI, filter tahun, peta interaktif 10 kab/kota Kaltim, ringkasan grafik klaster, dan tombol cepat untuk upload data. |
| `/analisis` | **Detail Klasterisasi** | Menampilkan hasil perhitungan K-Means secara lebih mendalam: *scatter plot* antar indikator, posisi *centroid* (Klaster Tinggi vs Rendah), dan tabel lengkap 10 kab/kota. |
| `/upload` *(atau Modal)* | **Unggah & Validasi Data** | Form unggah CSV/Excel, pratinjau isi tabel sebelum diproses, indikator status validasi kolom, tombol unduh template CSV, dan tombol eksekusi K-Means. |
| `/metodologi` | **Tentang & Metodologi** | Penjelasan singkat 3 indikator sampah, langkah algoritma K-Means ($K=2$) yang digunakan, serta sumber data referensi (mis. SIPSN). |

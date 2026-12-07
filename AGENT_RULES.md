# Agent Rules (`AGENT_RULES.md`)

Dokumen ini adalah aturan permanen untuk AI coding assistant saat mengerjakan proyek **Kinerja Sampah Kalimantan Timur** berdasarkan [TECH_SPEC.md](./TECH_SPEC.md).

---

## 1. Prinsip Kode
1. **Modular & Single-Responsibility:** Pisahkan komponen UI (`src/components/`), logika bisnis/algoritma (`src/lib/`), state global (`src/context/`), dan definisi tipe (`src/types/`). Hindari menaruh logika perhitungan K-Means atau query database langsung di dalam komponen UI besar.
2. **Hindari Duplikasi Kode:** Jika ada logika pemformatan angka, warna klaster (`0` = Merah/Prioritas Tinggi, `1` = Hijau/Prioritas Rendah), atau validasi yang dipakai berulang, ekstrak menjadi fungsi helper bersama di `src/lib/`.
3. **Utamakan Solusi Bawaan Framework:** Gunakan fitur bawaan **Next.js App Router**, **React**, **TypeScript**, dan **Tailwind CSS** terlebih dahulu. **Dilarang** menginstal library tambahan (seperti Redux, Axios, Lodash, Material UI, atau backend Python) tanpa persetujuan eksplisit pengguna.
4. **Kesesuaian Tipe Data:** Seluruh objek data harus mengikuti interface TypeScript di `src/types/waste.ts` agar konsisten dengan skema `v_waste_performances`.

---

## 2. Aturan Modifikasi
1. **Proteksi Skema Database:** **Dilarang** mengubah nama tabel (`regencies`, `waste_performances`), nama view (`v_waste_performances`), tipe kolom, atau constraint di database tanpa izin eksplisit pengguna.
2. **Proteksi File Sensitif:** **Dilarang** membaca, menimpa, menghapus, atau membocorkan isi `.env`, `.env.local`, atau kunci rahasia Supabase ke dalam kode *client-side* maupun log.
3. **Jaga Fitur yang Sudah Berjalan:** Saat memperbaiki bug atau menambah fitur baru, fokus hanya pada *root cause* dan file terkait. **Dilarang** merombak ulang (*refactor* besar) atau menghapus fitur/komponen dari task sebelumnya yang sudah diverifikasi berjalan.
4. **Cakupan Terbatas per Task:** Kerjakan hanya satu task aktif sesuai `TASKS.md` dalam satu waktu. Jangan melompat ke fase berikutnya sebelum task saat ini selesai dan terverifikasi.

---

## 3. Alur Kerja & Pelaporan
Setelah selesai mengerjakan satu task, AI **wajib** menyertakan ringkasan berikut:
1. **Daftar File yang Diubah/Dibuat:** Sebutkan path lengkap file yang baru dibuat atau dimodifikasi.
2. **Cara Verifikasi:** Jelaskan langkah konkret untuk memverifikasi hasil di browser (`http://localhost:3000` beserta rute spesifiknya) atau perintah pengujian otomatis (`npm run build` / `npm test` jika ada).
3. **Status Checklist:** Perbarui status task yang selesai di `TASKS.md` dari `- [ ]` menjadi `- [x]` hanya jika pekerjaan benar-benar tuntas tanpa error build.

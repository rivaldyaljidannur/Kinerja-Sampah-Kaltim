import Link from "next/link";
import ClusterBadge from "@/components/dashboard/ClusterBadge";

const INDICATORS = [
  {
    code: "A",
    title: "Timbulan Sampah Tahunan",
    unit: "ton/tahun",
    description:
      "Total volume/berat sampah yang dihasilkan oleh aktivitas rumah tangga maupun sejenis rumah tangga di suatu kabupaten/kota selama satu tahun.",
  },
  {
    code: "B",
    title: "Pengurangan Sampah Tahunan",
    unit: "ton/tahun & % (B/A)",
    description:
      "Upaya pengurangan timbulan dari sumber melalui pembatasan (reduce), pemanfaatan kembali (reuse), dan daur ulang (recycle/bank sampah).",
  },
  {
    code: "C",
    title: "Penanganan Sampah Tahunan",
    unit: "ton/tahun & % (C/A)",
    description:
      "Kegiatan pemilahan, pengumpulan, pengangkutan, pengolahan (TPST/komposting), hingga pemrosesan akhir di TPA.",
  },
];

const KMEANS_STEPS = [
  {
    step: "1. Normalisasi Data",
    detail:
      "Indikator numerik (Timbulan, % Pengurangan, dan % Penanganan) dinormalisasi menggunakan Min-Max Scaling ke rentang [0, 1] agar perbedaan satuan (ton vs persen) tidak membiaskan jarak.",
  },
  {
    step: "2. Penentuan 2 Centroid Awal (K=2)",
    detail:
      "Algoritma memilih dua titik pusat awal secara deterministik (berdasarkan nilai ekstrem kinerja rendah dan tinggi) untuk menjaga konsistensi hasil klasterisasi.",
  },
  {
    step: "3. Perhitungan Jarak Euclidean",
    detail:
      "Setiap kabupaten/kota dihitung jarak Euclidean-nya terhadap kedua centroid, lalu dimasukkan ke klaster dengan jarak terdekat.",
  },
  {
    step: "4. Pembaruan Centroid & Konvergensi",
    detail:
      "Posisi centroid dihitung ulang dari rata-rata anggota klaster. Langkah 3–4 diulang hingga tidak ada lagi kabupaten/kota yang berpindah klaster.",
  },
];

export default function MetodologiPage() {
  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
          Metodologi & Indikator Penilaian
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Penjelasan indikator kinerja pengelolaan sampah (mengacu format SIPSN KLHK) serta cara kerja pengelompokan wilayah menggunakan algoritma K-Means (K=2).
        </p>
      </div>

      {/* 3 Indikator Utama */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          1. Tiga Indikator Utama Pengelolaan Sampah
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {INDICATORS.map((ind) => (
            <div
              key={ind.code}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-xs font-bold text-emerald-700">
                  {ind.code}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {ind.unit}
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold text-slate-900">
                {ind.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {ind.description}
              </p>
            </div>
          ))}
        </div>
        <p className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
          <strong>Metrik Gabungan:</strong>{" "}
          <code>Sampah Terkelola = B + C</code> dan{" "}
          <code>% Sampah Terkelola = ((B + C) / A) × 100%</code>.
        </p>
      </div>

      {/* Cara Kerja K-Means */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          2. Tahapan Algoritma K-Means (K = 2)
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {KMEANS_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-sm font-semibold text-slate-900">
                {item.step}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Interpretasi Klaster */}
      <div className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          3. Interpretasi Hasil Klasterisasi
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Cluster 0 — Kinerja Pengelolaan Rendah
              </h3>
              <ClusterBadge cluster={0} showClusterCode />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Kelompok kabupaten/kota dengan persentase pengurangan dan penanganan sampah yang masih relatif rendah. Wilayah pada klaster ini ditetapkan sebagai{" "}
              <strong>Prioritas Tinggi</strong> untuk intervensi, penambahan infrastruktur TPS3R/TPA, dan pendampingan kebijakan.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Cluster 1 — Kinerja Pengelolaan Tinggi
              </h3>
              <ClusterBadge cluster={1} showClusterCode />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              Kelompok kabupaten/kota dengan capaian persentase sampah terkelola yang tinggi dan lebih baik dibanding rata-rata provinsi. Wilayah ini berstatus{" "}
              <strong>Prioritas Rendah</strong> (fokus pada pemeliharaan dan optimalisasi layanan).
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-sm text-slate-600">
          Ingin menguji dataset Anda sendiri dengan metode di atas?
        </p>
        <div className="flex gap-2">
          <Link
            href="/analisis"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Lihat Analisis Klaster
          </Link>
          <Link
            href="/upload"
            className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Upload Dataset CSV/Excel
          </Link>
        </div>
      </div>
    </section>
  );
}

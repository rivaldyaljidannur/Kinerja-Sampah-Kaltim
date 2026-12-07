"use client";

import Link from "next/link";
import { useState } from "react";
import FileDropzone from "@/components/upload/FileDropzone";
import ValidationPreview from "@/components/upload/ValidationPreview";
import { useDataset } from "@/context/DatasetContext";
import { parseWasteFile, type ParsedFileResult } from "@/lib/fileParser";
import { predictWithTrainedModel, runKMeansByYear } from "@/lib/kmeans";

type ClusteringMode = "trained" | "retrain";

export default function UploadPage() {
  const { source, setUploadedDataset, resetToDefault } = useDataset();
  const [parsed, setParsed] = useState<ParsedFileResult | null>(null);
  const [mode, setMode] = useState<ClusteringMode>("trained");
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedCount, setProcessedCount] = useState<number | null>(null);

  const handleFileSelected = async (file: File) => {
    setIsProcessing(true);
    setProcessedCount(null);
    try {
      const result = await parseWasteFile(file);
      setParsed(result);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRunKMeans = () => {
    if (!parsed || parsed.rows.length < 2) return;
    const clustered =
      mode === "trained"
        ? predictWithTrainedModel(parsed.rows)
        : runKMeansByYear(parsed.rows);
    setUploadedDataset(clustered);
    setProcessedCount(clustered.length);
  };

  const handleReset = () => {
    resetToDefault();
    setParsed(null);
    setProcessedCount(null);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Upload & Validasi Dataset (CSV / Excel)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Unggah data kinerja sampah untuk diklasifikasikan otomatis dengan model K-Means terlatih atau dilatih ulang pada sesi aktif.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/templates/template-kinerja-sampah.csv"
            download
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Unduh Template CSV
          </a>
          {source === "upload" && (
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-sm font-medium text-amber-800 hover:bg-amber-100"
            >
              Reset ke Data Bawaan
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => setMode("trained")}
            className={`rounded-lg border p-3 text-left transition-colors ${
              mode === "trained"
                ? "border-emerald-500 bg-emerald-50/70"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="text-sm font-semibold text-slate-900">
              Model Terlatih (<code>model_kmeans.joblib</code>)
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Otomatis memprediksi Cluster 0 / 1 berdasarkan centroid terlatih (% Sampah Terkelola).
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode("retrain")}
            className={`rounded-lg border p-3 text-left transition-colors ${
              mode === "retrain"
                ? "border-emerald-500 bg-emerald-50/70"
                : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <div className="text-sm font-semibold text-slate-900">
              Latih Ulang K-Means (K=2)
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Mempelajari centroid baru langsung dari data yang Anda unggah.
            </p>
          </button>
        </div>

        <FileDropzone
          onFileSelected={handleFileSelected}
          isProcessing={isProcessing}
        />
        <div className="text-xs text-slate-500">
          <strong>Kolom wajib:</strong>{" "}
          <code>Kabupaten/Kota</code>, <code>Tahun</code>,{" "}
          <code>Timbulan Sampah Tahunan (ton/tahun)(A)</code>,{" "}
          <code>Pengurangan Sampah Tahunan (ton/tahun)(B)</code>, dan{" "}
          <code>Penanganan Sampah Tahunan (ton/tahun)(C)</code>.
        </div>
      </div>

      {processedCount !== null && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 sm:flex-row sm:items-center">
          <span>
            Berhasil mengklasterisasi{" "}
            <strong>{processedCount} baris data</strong>! Peta, grafik, dan tabel telah diperbarui.
          </span>
          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-700"
            >
              Lihat Dashboard
            </Link>
            <Link
              href="/analisis"
              className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Lihat Detail Klaster
            </Link>
          </div>
        </div>
      )}

      {parsed && (
        <ValidationPreview
          fileName={parsed.fileName}
          rows={parsed.rows}
          errors={parsed.errors}
          onRunKMeans={handleRunKMeans}
        />
      )}
    </section>
  );
}

"use client";

import { useDataset } from "@/context/DatasetContext";

export default function FilterTahun() {
  const {
    availableYears,
    selectedYear,
    setSelectedYear,
    source,
    isLoading,
    error,
    resetToDefault,
  } = useDataset();

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <label
          htmlFor="filter-tahun"
          className="text-sm font-medium text-slate-600"
        >
          Tahun:
        </label>
        <select
          id="filter-tahun"
          value={selectedYear}
          onChange={(e) => setSelectedYear(Number(e.target.value))}
          disabled={isLoading}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 shadow-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-60"
        >
          {availableYears.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </select>
      </div>

      <span
        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
          isLoading
            ? "border-slate-200 bg-slate-100 text-slate-500"
            : source === "upload"
              ? "border-amber-200 bg-amber-50 text-amber-700"
              : source === "database"
                ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border-slate-200 bg-slate-100 text-slate-600"
        }`}
        title={error ?? undefined}
      >
        {isLoading
          ? "Memuat Supabase..."
          : source === "upload"
            ? "Dataset Upload (Sesi Aktif)"
            : source === "database"
              ? "Terhubung ke Supabase"
              : "Dataset Sampel Lokal"}
      </span>

      {source === "upload" && (
        <button
          type="button"
          onClick={resetToDefault}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Reset Data Bawaan
        </button>
      )}
    </div>
  );
}

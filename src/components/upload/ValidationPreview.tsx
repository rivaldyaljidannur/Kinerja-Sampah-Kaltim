"use client";

import { formatNumber } from "@/lib/formatters";
import type { WasteInputRow } from "@/types/waste";

interface ValidationPreviewProps {
  fileName: string;
  rows: WasteInputRow[];
  errors: string[];
  onRunKMeans: () => void;
}

export default function ValidationPreview({
  fileName,
  rows,
  errors,
  onRunKMeans,
}: ValidationPreviewProps) {
  const isValid = rows.length >= 2 && errors.length === 0;

  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Pratinjau & Validasi: {fileName}
          </h2>
          <p className="text-xs text-slate-500">
            Ditemukan {rows.length} baris valid • {errors.length} error validasi
          </p>
        </div>

        <button
          type="button"
          onClick={onRunKMeans}
          disabled={!isValid}
          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Proses K-Means (K=2)
        </button>
      </div>

      {errors.length > 0 && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
          <p className="font-semibold">Ditemukan masalah validasi:</p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {errors.slice(0, 8).map((err, i) => (
              <li key={i}>{err}</li>
            ))}
            {errors.length > 8 && (
              <li>...dan {errors.length - 8} error lainnya.</li>
            )}
          </ul>
        </div>
      )}

      {rows.length > 0 && (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2">Kabupaten/Kota</th>
                <th className="px-3 py-2 text-center">Tahun</th>
                <th className="px-3 py-2 text-right">Timbulan (ton)</th>
                <th className="px-3 py-2 text-right">Pengurangan (ton)</th>
                <th className="px-3 py-2 text-right">Penanganan (ton)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.slice(0, 12).map((row, idx) => (
                <tr key={`${row.kabupaten_kota}-${row.tahun}-${idx}`}>
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-800">
                    {row.kabupaten_kota}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-center text-slate-600">
                    {row.tahun}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right text-slate-700">
                    {formatNumber(row.timbulan_sampah, 2)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right text-slate-700">
                    {formatNumber(row.pengurangan_sampah, 2)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-right text-slate-700">
                    {formatNumber(row.penanganan_sampah, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 12 && (
            <p className="mt-2 text-xs text-slate-500">
              Menampilkan 12 dari {rows.length} baris data.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

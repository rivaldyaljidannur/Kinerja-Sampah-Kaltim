"use client";

import { useMemo } from "react";
import { useDataset } from "@/context/DatasetContext";
import { formatNumber, formatPercent } from "@/lib/formatters";

export default function KpiCards() {
  const { records, selectedYear, isLoading } = useDataset();

  const summary = useMemo(() => {
    const count = records.length;
    if (count === 0) {
      return {
        totalTimbulan: 0,
        avgPengurangan: 0,
        avgPenanganan: 0,
        highPriorityCount: 0,
        lowPriorityCount: 0,
      };
    }

    const totalTimbulan = records.reduce(
      (sum, item) => sum + item.timbulan_sampah,
      0
    );
    const avgPengurangan =
      records.reduce((sum, item) => sum + item.persen_pengurangan, 0) / count;
    const avgPenanganan =
      records.reduce((sum, item) => sum + item.persen_penanganan, 0) / count;
    const highPriorityCount = records.filter((item) => item.cluster === 0).length;
    const lowPriorityCount = records.filter((item) => item.cluster === 1).length;

    return {
      totalTimbulan,
      avgPengurangan,
      avgPenanganan,
      highPriorityCount,
      lowPriorityCount,
    };
  }, [records]);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="h-3 w-28 rounded bg-slate-200" />
            <div className="mt-3 h-7 w-36 rounded bg-slate-200" />
            <div className="mt-2 h-3 w-40 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Total Timbulan ({selectedYear})
        </p>
        <p className="mt-2 text-2xl font-bold text-slate-900">
          {formatNumber(summary.totalTimbulan, 2)}
        </p>
        <p className="mt-1 text-xs text-slate-500">ton/tahun (10 kab/kota)</p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Rata-rata Pengurangan
        </p>
        <p className="mt-2 text-2xl font-bold text-emerald-700">
          {formatPercent(summary.avgPengurangan)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Persentase pengurangan terhadap timbulan
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Rata-rata Penanganan
        </p>
        <p className="mt-2 text-2xl font-bold text-sky-700">
          {formatPercent(summary.avgPenanganan)}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Persentase penanganan terhadap timbulan
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
          Sebaran Klaster (K=2)
        </p>
        <div className="mt-2 flex items-baseline gap-3">
          <span className="text-2xl font-bold text-rose-600">
            {summary.highPriorityCount}
          </span>
          <span className="text-xs font-medium text-rose-700">
            Kinerja Rendah
          </span>
          <span className="text-slate-300">•</span>
          <span className="text-2xl font-bold text-emerald-600">
            {summary.lowPriorityCount}
          </span>
          <span className="text-xs font-medium text-emerald-700">
            Kinerja Tinggi
          </span>
        </div>
        {/* <p className="mt-1 text-xs text-slate-500">
          C0: Kinerja Rendah • C1: Kinerja Tinggi
        </p> */}
      </div>
    </div>
  );
}

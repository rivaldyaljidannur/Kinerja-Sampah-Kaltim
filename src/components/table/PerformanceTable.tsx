"use client";

import { useMemo, useState } from "react";
import { useDataset } from "@/context/DatasetContext";
import ClusterBadge from "@/components/dashboard/ClusterBadge";
import { formatNumber, formatPercent } from "@/lib/formatters";
import type { ClusterId } from "@/types/waste";

type SortKey =
  | "kabupaten_kota"
  | "timbulan_sampah"
  | "persen_pengurangan"
  | "persen_penanganan"
  | "persen_terkelola"
  | "cluster";

export default function PerformanceTable() {
  const { records, selectedYear, isLoading } = useDataset();
  const [search, setSearch] = useState("");
  const [clusterFilter, setClusterFilter] = useState<"all" | ClusterId>("all");
  const [sortKey, setSortKey] = useState<SortKey>("persen_terkelola");
  const [sortAsc, setSortAsc] = useState(false);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records
      .filter((item) => {
        const matchesSearch = item.kabupaten_kota.toLowerCase().includes(q);
        const matchesCluster =
          clusterFilter === "all" || item.cluster === clusterFilter;
        return matchesSearch && matchesCluster;
      })
      .sort((a, b) => {
        const valA = a[sortKey];
        const valB = b[sortKey];
        if (typeof valA === "string" && typeof valB === "string") {
          return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
        }
        return sortAsc
          ? Number(valA) - Number(valB)
          : Number(valB) - Number(valA);
      });
  }, [records, search, clusterFilter, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(key === "kabupaten_kota");
    }
  };

  const sortIndicator = (key: SortKey) => {
    if (sortKey !== key) return "";
    return sortAsc ? " ↑" : " ↓";
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Tabel Kinerja & Hasil Klasterisasi ({selectedYear})
          </h2>
          <p className="text-xs text-slate-500">
            Klik judul kolom untuk mengurutkan data 10 kabupaten/kota
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kab/kota..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          <select
            value={clusterFilter}
            onChange={(e) => {
              const val = e.target.value;
              setClusterFilter(val === "all" ? "all" : (Number(val) as ClusterId));
            }}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-emerald-500 focus:outline-none"
          >
            <option value="all">Semua Klaster</option>
            <option value="0">Cluster 0 (Kinerja Rendah)</option>
            <option value="1">Cluster 1 (Kinerja Tinggi)</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
            <tr>
              <th
                onClick={() => handleSort("kabupaten_kota")}
                className="cursor-pointer px-4 py-3 hover:text-slate-900"
              >
                Kabupaten/Kota{sortIndicator("kabupaten_kota")}
              </th>
              <th
                onClick={() => handleSort("timbulan_sampah")}
                className="cursor-pointer px-4 py-3 text-right hover:text-slate-900"
              >
                Timbulan (ton){sortIndicator("timbulan_sampah")}
              </th>
              <th
                onClick={() => handleSort("persen_pengurangan")}
                className="cursor-pointer px-4 py-3 text-right hover:text-slate-900"
              >
                Pengurangan{sortIndicator("persen_pengurangan")}
              </th>
              <th
                onClick={() => handleSort("persen_penanganan")}
                className="cursor-pointer px-4 py-3 text-right hover:text-slate-900"
              >
                Penanganan{sortIndicator("persen_penanganan")}
              </th>
              <th
                onClick={() => handleSort("persen_terkelola")}
                className="cursor-pointer px-4 py-3 text-right hover:text-slate-900"
              >
                Terkelola{sortIndicator("persen_terkelola")}
              </th>
              <th
                onClick={() => handleSort("cluster")}
                className="cursor-pointer px-4 py-3 hover:text-slate-900"
              >
                Status Klaster{sortIndicator("cluster")}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td colSpan={6} className="px-4 py-3">
                    <div className="h-4 w-full rounded bg-slate-100" />
                  </td>
                </tr>
              ))
            ) : filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-sm text-slate-500"
                >
                  Tidak ada wilayah yang cocok dengan filter pencarian.
                </td>
              </tr>
            ) : (
              filteredRecords.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                    {item.kabupaten_kota}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                    {formatNumber(item.timbulan_sampah, 2)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                    {formatPercent(item.persen_pengurangan)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                    {formatPercent(item.persen_penanganan)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-800">
                    {formatPercent(item.persen_terkelola)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <ClusterBadge cluster={item.cluster} showClusterCode />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

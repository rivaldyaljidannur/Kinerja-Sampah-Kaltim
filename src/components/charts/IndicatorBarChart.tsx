"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDataset } from "@/context/DatasetContext";
import { formatPercent } from "@/lib/formatters";

function shortenRegionName(name: string): string {
  return name
    .replace("Kab. ", "")
    .replace("Kota ", "")
    .replace("Kutai Kartanegara", "Kukar")
    .replace("Penajam Paser Utara", "PPU")
    .replace("Mahakam Ulu", "Mahulu");
}

export default function IndicatorBarChart() {
  const { records, selectedYear, isLoading } = useDataset();

  const chartData = useMemo(
    () =>
      records.map((item) => ({
        name: shortenRegionName(item.kabupaten_kota),
        fullName: item.kabupaten_kota,
        persenPengurangan: Number(item.persen_pengurangan.toFixed(2)),
        persenPenanganan: Number(item.persen_penanganan.toFixed(2)),
        prioritas: item.prioritas,
      })),
    [records]
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Perbandingan % Pengurangan & Penanganan ({selectedYear})
        </h2>
        <p className="text-xs text-slate-500">
          Persentase capaian masing-masing kabupaten/kota terhadap timbulan sampah
        </p>
      </div>

      <div className="h-[320px] w-full">
        {isLoading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
        ) : chartData.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
            Belum ada data kinerja untuk tahun {selectedYear}.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 8, right: 12, left: 0, bottom: 24 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: "#475569" }}
              angle={-25}
              textAnchor="end"
              interval={0}
              height={52}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#475569" }}
              unit="%"
              width={44}
            />
            <Tooltip
              formatter={(value, name) => [
                formatPercent(Number(value ?? 0)),
                name === "persenPengurangan"
                  ? "Pengurangan (%)"
                  : "Penanganan (%)",
              ]}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
              contentStyle={{
                borderRadius: "8px",
                borderColor: "#cbd5e1",
                fontSize: "12px",
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
              formatter={(value) =>
                value === "persenPengurangan"
                  ? "Pengurangan (%)"
                  : "Penanganan (%)"
              }
            />
            <Bar
              dataKey="persenPengurangan"
              fill="#10b981"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="persenPenanganan"
              fill="#0ea5e9"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

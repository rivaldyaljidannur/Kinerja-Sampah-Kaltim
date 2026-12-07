"use client";

import { useMemo } from "react";
import {
  CartesianGrid,
  LabelList,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useDataset } from "@/context/DatasetContext";
import { formatNumber, formatPercent, getClusterStyle } from "@/lib/formatters";
import type { WastePerformance } from "@/types/waste";

interface ScatterPoint {
  name: string;
  x: number;
  y: number;
  pengurangan: number;
  penanganan: number;
  prioritas: string;
}

function toScatterPoint(item: WastePerformance): ScatterPoint {
  return {
    name: item.kabupaten_kota,
    x: Number(item.persen_terkelola.toFixed(2)),
    y: Math.round(item.timbulan_sampah),
    pengurangan: Number(item.persen_pengurangan.toFixed(2)),
    penanganan: Number(item.persen_penanganan.toFixed(2)),
    prioritas: getClusterStyle(item.cluster).label,
  };
}

function formatVolumeTick(value: number): string {
  if (value === 0) return "0";
  if (value >= 1000) return `${Math.round(value / 1000)}k`;
  return String(value);
}

interface DotShapeProps {
  cx?: number;
  cy?: number;
  fill?: string;
}

function CustomScatterDot({ cx, cy, fill }: DotShapeProps) {
  if (cx === undefined || cy === undefined) return null;
  return (
    <circle
      cx={cx}
      cy={cy}
      r={7}
      fill={fill}
      stroke="#0f172a"
      strokeWidth={1.6}
    />
  );
}

export default function ScatterClusterChart() {
  const { records, selectedYear, isLoading } = useDataset();

  const { cluster0Points, cluster1Points } = useMemo(() => {
    const c0 = records.filter((item) => item.cluster === 0);
    const c1 = records.filter((item) => item.cluster === 1);

    return {
      cluster0Points: c0.map(toScatterPoint),
      cluster1Points: c1.map(toScatterPoint),
    };
  }, [records]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4">
        <h2 className="text-base font-bold text-slate-900 sm:text-lg">
          Diagram Hasil Klaster K-Means — Tahun {selectedYear}
        </h2>
        <p className="text-xs text-slate-500">
          Sumbu X: Persentase Sampah Terkelola (%) • Sumbu Y: Volume Timbulan Sampah (ton/tahun)
        </p>
      </div>

      <div className="h-[420px] w-full">
        {isLoading ? (
          <div className="h-full w-full animate-pulse rounded-lg bg-slate-100" />
        ) : records.length === 0 ? (
          <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-200 text-sm text-slate-500">
            Belum ada data klaster untuk tahun {selectedYear}.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 28, right: 24, bottom: 28, left: 16 }}>
              <CartesianGrid
                vertical={false}
                stroke="#e2e8f0"
                strokeDasharray="0"
              />
              <XAxis
                type="number"
                dataKey="x"
                name="Persentase Terkelola"
                domain={["dataMin - 6", "dataMax + 6"]}
                tickFormatter={(val) => `${Math.round(Number(val))}`}
                tick={{ fontSize: 12, fill: "#334155" }}
                axisLine={{ stroke: "#334155" }}
                tickLine={false}
                label={{
                  value: "Persentase Penanganan / Terkelola (%)",
                  position: "insideBottom",
                  offset: -16,
                  style: {
                    fontSize: 12,
                    fontWeight: 600,
                    fill: "#065f46",
                  },
                }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="Volume Sampah"
                domain={[0, (dataMax: number) => Math.ceil((dataMax + 25000) / 50000) * 50000]}
                tickFormatter={(val) => formatVolumeTick(Number(val))}
                tick={{ fontSize: 12, fill: "#334155" }}
                axisLine={{ stroke: "#334155" }}
                tickLine={false}
                width={52}
                label={{
                  value: "Volume Sampah (ton/tahun)",
                  angle: -90,
                  position: "insideLeft",
                  offset: -4,
                  style: {
                    textAnchor: "middle",
                    fontSize: 12,
                    fontWeight: 600,
                    fill: "#065f46",
                  },
                }}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const pt = payload[0].payload as ScatterPoint;
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 text-xs shadow-md">
                      <p className="font-semibold text-slate-900">{pt.name}</p>
                      <p className="text-slate-600">Status: {pt.prioritas}</p>
                      <p className="mt-1 text-slate-700">
                        Volume Sampah:{" "}
                        <strong>{formatNumber(pt.y, 0)} ton/thn</strong>
                      </p>
                      <p className="text-slate-700">
                        Sampah Terkelola: <strong>{formatPercent(pt.x)}</strong>
                      </p>
                      <p className="text-slate-700">
                        Pengurangan: <strong>{formatPercent(pt.pengurangan)}</strong>
                      </p>
                      <p className="text-slate-700">
                        Penanganan: <strong>{formatPercent(pt.penanganan)}</strong>
                      </p>
                    </div>
                  );
                }}
              />
              <Legend
                verticalAlign="top"
                align="right"
                wrapperStyle={{
                  fontSize: "12px",
                  padding: "6px 10px",
                  border: "1px solid #cbd5e1",
                  borderRadius: "6px",
                  backgroundColor: "#ffffff",
                }}
              />
              <Scatter
                name="Kinerja Tinggi (Penanganan Baik)"
                data={cluster1Points}
                fill="#059669"
                shape={<CustomScatterDot />}
              >
                <LabelList
                  dataKey="name"
                  position="top"
                  offset={10}
                  style={{ fontSize: "11px", fill: "#334155", fontWeight: 500 }}
                />
              </Scatter>
              <Scatter
                name="Kinerja Rendah (Penanganan Rendah)"
                data={cluster0Points}
                fill="#dc2626"
                shape={<CustomScatterDot />}
              >
                <LabelList
                  dataKey="name"
                  position="top"
                  offset={10}
                  style={{ fontSize: "11px", fill: "#334155", fontWeight: 500 }}
                />
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}

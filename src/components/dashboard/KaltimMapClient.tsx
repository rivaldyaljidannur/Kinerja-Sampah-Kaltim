"use client";

import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useMemo, useRef } from "react";
import { useDataset } from "@/context/DatasetContext";
import { formatNumber, formatPercent, getClusterStyle } from "@/lib/formatters";

const REGENCY_COORDINATES: Record<string, [number, number]> = {
  "kab. paser": [-1.9114, 116.1972],
  "kab. kutai kartanegara": [-0.4153, 116.9889],
  "kab. berau": [2.1489, 117.4936],
  "kab. kutai barat": [-0.2286, 115.6914],
  "kab. kutai timur": [0.4958, 117.5356],
  "kab. penajam paser utara": [-1.2986, 116.7119],
  "kab. mahakam ulu": [0.5314, 115.2283],
  "kota balikpapan": [-1.2379, 116.8529],
  "kota samarinda": [-0.5022, 117.1536],
  "kota bontang": [0.1333, 117.5],
};

export default function KaltimMapClient() {
  const { records, selectedYear, isLoading } = useDataset();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  const stats = useMemo(() => {
    const c0 = records.filter((r) => r.cluster === 0);
    const c1 = records.filter((r) => r.cluster === 1);

    const avgPenangananC0 =
      c0.length > 0
        ? c0.reduce((sum, r) => sum + r.persen_penanganan, 0) / c0.length
        : 0;
    const avgPenangananC1 =
      c1.length > 0
        ? c1.reduce((sum, r) => sum + r.persen_penanganan, 0) / c1.length
        : 0;

    const totalTimbulan = records.reduce(
      (sum, r) => sum + r.timbulan_sampah,
      0
    );
    const avgPenangananAll =
      records.length > 0
        ? records.reduce((sum, r) => sum + r.persen_penanganan, 0) /
          records.length
        : 0;

    return {
      c0Count: c0.length,
      c1Count: c1.length,
      avgPenangananC0,
      avgPenangananC1,
      totalTimbulan,
      avgPenangananAll,
    };
  }, [records]);

  // Inisialisasi peta Leaflet secara imperatif agar aman di React 19 StrictMode
  useEffect(() => {
    const el = containerRef.current;
    if (!el || isLoading) return;

    const map = L.map(el, {
      center: [0.25, 116.4],
      zoom: 6,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    L.control.scale({ position: "bottomleft", imperial: false }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, [isLoading]);

  // Perbarui marker setiap kali data atau tahun berubah
  useEffect(() => {
    const layerGroup = markersLayerRef.current;
    if (!layerGroup) return;

    layerGroup.clearLayers();

    for (const item of records) {
      const coords = REGENCY_COORDINATES[item.kabupaten_kota.toLowerCase()];
      if (!coords) continue;

      const style = getClusterStyle(item.cluster);

      // Halo luar transparan
      L.circleMarker(coords, {
        radius: 18,
        color: "transparent",
        fillColor: style.fillHex,
        fillOpacity: 0.25,
        interactive: false,
      }).addTo(layerGroup);

      // Titik inti dengan border gelap dan tooltip detail
      const marker = L.circleMarker(coords, {
        radius: 9,
        color: "#0f172a",
        weight: 2,
        fillColor: style.fillHex,
        fillOpacity: 0.95,
      });

      const tooltipHtml = `
        <div style="font-size:12px;line-height:1.45;min-width:180px;">
          <div style="font-weight:700;margin-bottom:3px;color:#0f172a;">
            ${item.kabupaten_kota} (${item.tahun})
          </div>
          <div>Status: <strong>${style.label}</strong> (C${item.cluster})</div>
          <div>Timbulan: <strong>${formatNumber(item.timbulan_sampah, 2)}</strong> ton</div>
          <div>Pengurangan: <strong>${formatPercent(item.persen_pengurangan)}</strong></div>
          <div>Penanganan: <strong>${formatPercent(item.persen_penanganan)}</strong></div>
          <div>Terkelola: <strong>${formatPercent(item.persen_terkelola)}</strong></div>
        </div>
      `;

      marker.bindTooltip(tooltipHtml, {
        direction: "top",
        offset: [0, -8],
        opacity: 0.97,
      });

      marker.addTo(layerGroup);
    }
  }, [records, isLoading]);

  return (
    <div className="rounded-xl border border-slate-200 border-t-4 border-t-emerald-600 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Peta Sebaran Klaster Kalimantan Timur ({selectedYear})
          </h2>
          <p className="text-xs text-slate-500">
            Arahkan kursor ke titik kabupaten/kota untuk melihat detail indikator kinerja sampah
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Peta Leaflet (2/3 lebar di desktop) */}
        <div className="lg:col-span-2">
          {isLoading ? (
            <div className="h-[420px] w-full animate-pulse rounded-lg bg-slate-100" />
          ) : (
            <div
              ref={containerRef}
              className="relative z-0 h-[420px] w-full overflow-hidden rounded-lg border border-slate-200"
            />
          )}
        </div>

        {/* Panel Legenda & Ringkasan (1/3 lebar di desktop) */}
        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-emerald-500/70 bg-white p-4 shadow-sm">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Legenda Klaster ({selectedYear})
            </h3>

            <div className="mt-3 space-y-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100">
                  <span className="h-3 w-3 rounded-full bg-rose-500" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-rose-700">
                    Kinerja Rendah (Cluster 0)
                  </p>
                  <p className="text-xs text-slate-600">
                    Penanganan rendah (~
                    {formatPercent(stats.avgPenangananC0, 1)})
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                  <span className="h-3 w-3 rounded-full bg-emerald-500" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-emerald-700">
                    Kinerja Tinggi (Cluster 1)
                  </p>
                  <p className="text-xs text-slate-600">
                    Penanganan baik (~
                    {formatPercent(stats.avgPenangananC1, 1)})
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 p-4 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Ringkasan Data {selectedYear}
            </h3>

            <dl className="mt-3 divide-y divide-slate-200 text-sm">
              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-600">Total Wilayah:</dt>
                <dd className="font-semibold text-emerald-700">
                  {records.length} Kab/Kota
                </dd>
              </div>

              <div className="flex items-center justify-between py-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  Kinerja Rendah:
                </dt>
                <dd className="font-semibold text-rose-600">
                  {stats.c0Count} daerah
                </dd>
              </div>

              <div className="flex items-center justify-between py-2">
                <dt className="flex items-center gap-2 text-slate-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Kinerja Tinggi:
                </dt>
                <dd className="font-semibold text-emerald-600">
                  {stats.c1Count} daerah
                </dd>
              </div>

              <div className="flex items-center justify-between py-2">
                <dt className="text-slate-600">Total Sampah:</dt>
                <dd className="font-semibold text-slate-900">
                  {formatNumber(stats.totalTimbulan, 0)} ton
                </dd>
              </div>

              <div className="flex items-center justify-between pt-2">
                <dt className="text-slate-600">Rata-rata Penanganan:</dt>
                <dd className="font-semibold text-emerald-700">
                  {formatPercent(stats.avgPenangananAll, 1)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}

import FilterTahun from "@/components/layout/FilterTahun";
import ScatterClusterChart from "@/components/charts/ScatterClusterChart";
import PerformanceTable from "@/components/table/PerformanceTable";

export default function AnalisisPage() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Analisis Klasterisasi K-Means (K=2)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Sebaran posisi klaster, nilai centroid rata-rata, dan peringkat kinerja 10 kabupaten/kota.
          </p>
        </div>
        <FilterTahun />
      </div>

      <ScatterClusterChart />
      <PerformanceTable />
    </section>
  );
}

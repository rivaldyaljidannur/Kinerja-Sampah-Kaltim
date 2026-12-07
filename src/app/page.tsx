import FilterTahun from "@/components/layout/FilterTahun";
import KpiCards from "@/components/dashboard/KpiCards";
import KaltimMap from "@/components/dashboard/KaltimMap";
import IndicatorBarChart from "@/components/charts/IndicatorBarChart";

export default function DashboardPage() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Dashboard Kinerja Pengelolaan Sampah Kaltim
          </h1>
          {/* <p className="mt-1 text-sm text-slate-600">
            Pemetaan klaster kinerja rendah (Cluster 0) dan kinerja tinggi (Cluster 1) pada 10 kabupaten/kota.
          </p> */}
        </div>
        <FilterTahun />
      </div>

      <KpiCards />

      <KaltimMap />

      <IndicatorBarChart />
    </section>
  );
}

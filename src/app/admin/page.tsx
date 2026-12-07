"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import ClusterBadge from "@/components/dashboard/ClusterBadge";
import FilterTahun from "@/components/layout/FilterTahun";
import { useDataset } from "@/context/DatasetContext";
import { formatNumber, formatPercent } from "@/lib/formatters";
import { predictClusterFromMetrics } from "@/lib/kmeans";
import { getSupabaseClient } from "@/lib/supabase";
import type { Regency, WastePerformance } from "@/types/waste";

interface FormState {
  regency_id: number;
  year: number;
  timbulan_sampah: string;
  pengurangan_sampah: string;
  penanganan_sampah: string;
}

const INITIAL_FORM: FormState = {
  regency_id: 1,
  year: 2024,
  timbulan_sampah: "",
  pengurangan_sampah: "",
  penanganan_sampah: "",
};

export default function AdminPage() {
  const router = useRouter();
  const { records, selectedYear, refreshFromDatabase } = useDataset();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [regencies, setRegencies] = useState<Regency[]>([]);
  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [editingLabel, setEditingLabel] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      router.replace("/login");
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        router.replace("/login");
      } else {
        setUserEmail(data.session.user.email ?? "Admin");
        setCheckingAuth(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/login");
      } else {
        setUserEmail(session.user.email ?? "Admin");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase || checkingAuth) return;

    supabase
      .from("regencies")
      .select("*")
      .order("id", { ascending: true })
      .then(({ data }) => {
        if (data && data.length > 0) {
          setRegencies(data as Regency[]);
          setForm((prev) => ({
            ...prev,
            regency_id: (data[0] as Regency).id,
            year: selectedYear,
          }));
        }
      });
  }, [checkingAuth, selectedYear]);

  // Prediksi klaster otomatis secara real-time saat admin mengisi angka
  const livePrediction = useMemo(() => {
    const timbulan = Number(form.timbulan_sampah);
    const pengurangan = Number(form.pengurangan_sampah);
    const penanganan = Number(form.penanganan_sampah);

    if (
      !Number.isFinite(timbulan) ||
      timbulan <= 0 ||
      !Number.isFinite(pengurangan) ||
      pengurangan < 0 ||
      !Number.isFinite(penanganan) ||
      penanganan < 0
    ) {
      return null;
    }

    return predictClusterFromMetrics(timbulan, pengurangan, penanganan);
  }, [form.timbulan_sampah, form.pengurangan_sampah, form.penanganan_sampah]);

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/login");
  };

  const handleEditClick = (row: WastePerformance) => {
    setEditingLabel(`${row.kabupaten_kota} (${row.tahun})`);
    setForm({
      regency_id: row.regency_id,
      year: row.tahun,
      timbulan_sampah: String(row.timbulan_sampah),
      pengurangan_sampah: String(row.pengurangan_sampah),
      penanganan_sampah: String(row.penanganan_sampah),
    });
    setStatusMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancelEdit = () => {
    setEditingLabel(null);
    setForm({
      ...INITIAL_FORM,
      regency_id: regencies[0]?.id ?? 1,
      year: selectedYear,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    const supabase = getSupabaseClient();
    if (!supabase) return;

    if (!livePrediction) {
      setStatusMessage({
        type: "error",
        text: "Pastikan nilai Timbulan (> 0), Pengurangan (≥ 0), dan Penanganan (≥ 0) valid.",
      });
      return;
    }

    const timbulan = Number(form.timbulan_sampah);
    const pengurangan = Number(form.pengurangan_sampah);
    const penanganan = Number(form.penanganan_sampah);

    setIsSaving(true);
    try {
      const { error } = await supabase.from("waste_performances").upsert(
        {
          regency_id: form.regency_id,
          year: form.year,
          timbulan_sampah: timbulan,
          pengurangan_sampah: pengurangan,
          persen_pengurangan: livePrediction.persenPengurangan,
          penanganan_sampah: penanganan,
          persen_penanganan: livePrediction.persenPenanganan,
          sampah_terkelola: livePrediction.sampahTerkelola,
          persen_terkelola: livePrediction.persenTerkelola,
          cluster: livePrediction.cluster,
          prioritas: livePrediction.prioritas,
        },
        { onConflict: "regency_id,year" }
      );

      if (error) {
        setStatusMessage({ type: "error", text: error.message });
        return;
      }

      await refreshFromDatabase();
      const kinerjaLabel =
        livePrediction.cluster === 0 ? "Kinerja Rendah" : "Kinerja Tinggi";
      setStatusMessage({
        type: "success",
        text: editingLabel
          ? `Data ${editingLabel} berhasil diperbarui (Otomatis masuk Cluster ${livePrediction.cluster} — ${kinerjaLabel}).`
          : `Data berhasil disimpan dan otomatis masuk Cluster ${livePrediction.cluster} (${kinerjaLabel}).`,
      });
      handleCancelEdit();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (row: WastePerformance) => {
    const confirmed = window.confirm(
      `Hapus data ${row.kabupaten_kota} tahun ${row.tahun}?`
    );
    if (!confirmed) return;

    const supabase = getSupabaseClient();
    if (!supabase) return;

    setStatusMessage(null);
    const { error } = await supabase
      .from("waste_performances")
      .delete()
      .eq("id", row.id);

    if (error) {
      setStatusMessage({ type: "error", text: error.message });
      return;
    }

    await refreshFromDatabase();
    setStatusMessage({
      type: "success",
      text: `Data ${row.kabupaten_kota} (${row.tahun}) berhasil dihapus.`,
    });
  };

  if (checkingAuth) {
    return (
      <section className="py-12 text-center text-sm text-slate-500">
        Memverifikasi akses admin...
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Panel Admin Data Kinerja Sampah
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Login sebagai <strong className="text-slate-800">{userEmail}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Logout
        </button>
      </div>

      {statusMessage && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            statusMessage.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Form Tambah / Edit dengan Prediksi Klaster Otomatis */}
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              {editingLabel
                ? `Edit Data: ${editingLabel}`
                : "Tambah / Perbarui Data Kinerja Tahunan"}
            </h2>
            <p className="text-xs text-slate-500">
              Cluster ditentukan otomatis menggunakan model K-Means terlatih (<code>model_kmeans.joblib</code>)
            </p>
          </div>
          {editingLabel && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Batal Edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-700">
              Kabupaten/Kota
            </label>
            <select
              value={form.regency_id}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  regency_id: Number(e.target.value),
                }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            >
              {regencies.map((reg) => (
                <option key={reg.id} value={reg.id}>
                  {reg.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Tahun
            </label>
            <input
              type="number"
              min={2000}
              max={2100}
              required
              value={form.year}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, year: Number(e.target.value) }))
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Timbulan Sampah (ton/tahun)
            </label>
            <input
              type="number"
              step="any"
              min="0.01"
              required
              value={form.timbulan_sampah}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, timbulan_sampah: e.target.value }))
              }
              placeholder="mis. 44299.9"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Pengurangan Sampah (ton/tahun)
            </label>
            <input
              type="number"
              step="any"
              min="0"
              required
              value={form.pengurangan_sampah}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  pengurangan_sampah: e.target.value,
                }))
              }
              placeholder="mis. 4396.04"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Penanganan Sampah (ton/tahun)
            </label>
            <input
              type="number"
              step="any"
              min="0"
              required
              value={form.penanganan_sampah}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  penanganan_sampah: e.target.value,
                }))
              }
              placeholder="mis. 27528.26"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Preview Hasil Prediksi Klaster Otomatis */}
          <div className="flex flex-col justify-center rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Prediksi Klaster Otomatis
            </span>
            {livePrediction ? (
              <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <ClusterBadge cluster={livePrediction.cluster} showClusterCode />
                <span className="text-xs text-slate-600">
                  Terkelola:{" "}
                  <strong>{formatPercent(livePrediction.persenTerkelola)}</strong>
                </span>
              </div>
            ) : (
              <span className="mt-1 text-xs text-slate-400">
                Isi Timbulan, Pengurangan, & Penanganan...
              </span>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSaving || !livePrediction}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {isSaving
              ? "Menyimpan..."
              : editingLabel
                ? "Simpan Perubahan"
                : "Simpan & Klasterisasi Otomatis"}
          </button>
        </div>
      </form>

      {/* Tabel Manajemen Data */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-base font-semibold text-slate-900">
            Data Tersimpan di Database ({selectedYear})
          </h2>
          <FilterTahun />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-3 py-2.5">Kabupaten/Kota</th>
                <th className="px-3 py-2.5 text-right">Timbulan</th>
                <th className="px-3 py-2.5 text-right">Pengurangan</th>
                <th className="px-3 py-2.5 text-right">Penanganan</th>
                <th className="px-3 py-2.5 text-right">Terkelola</th>
                <th className="px-3 py-2.5">Klaster</th>
                <th className="px-3 py-2.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-3 py-2.5 font-medium text-slate-900">
                    {row.kabupaten_kota}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right text-slate-700">
                    {formatNumber(row.timbulan_sampah, 2)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right text-slate-700">
                    {formatPercent(row.persen_pengurangan)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right text-slate-700">
                    {formatPercent(row.persen_penanganan)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-medium text-slate-800">
                    {formatPercent(row.persen_terkelola)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <ClusterBadge cluster={row.cluster} showClusterCode />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleEditClick(row)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(row)}
                        className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DUMMY_WASTE_DATA } from "@/data/dummyWasteData";
import { getSupabaseClient } from "@/lib/supabase";
import type {
  ClusterId,
  DatasetSource,
  PriorityLabel,
  RegencyType,
  WastePerformance,
} from "@/types/waste";

interface DatasetContextValue {
  allRecords: WastePerformance[];
  records: WastePerformance[];
  availableYears: number[];
  selectedYear: number;
  setSelectedYear: (year: number) => void;
  source: DatasetSource;
  isLoading: boolean;
  error: string | null;
  setUploadedDataset: (uploadedRecords: WastePerformance[]) => void;
  resetToDefault: () => void;
  refreshFromDatabase: () => Promise<void>;
}

const DatasetContext = createContext<DatasetContextValue | undefined>(undefined);

function getSortedUniqueYears(data: WastePerformance[]): number[] {
  return Array.from(new Set(data.map((item) => item.tahun))).sort(
    (a, b) => b - a
  );
}

function normalizeSupabaseRow(row: Record<string, unknown>): WastePerformance {
  return {
    id: String(row.id ?? ""),
    province: String(row.province ?? "Kalimantan Timur"),
    regency_id: Number(row.regency_id ?? 0),
    kabupaten_kota: String(row.kabupaten_kota ?? ""),
    tipe_wilayah: (row.tipe_wilayah === "Kota"
      ? "Kota"
      : "Kabupaten") as RegencyType,
    region_code: row.region_code ? String(row.region_code) : null,
    tahun: Number(row.tahun ?? 0),
    timbulan_sampah: Number(row.timbulan_sampah ?? 0),
    pengurangan_sampah: Number(row.pengurangan_sampah ?? 0),
    persen_pengurangan: Number(row.persen_pengurangan ?? 0),
    penanganan_sampah: Number(row.penanganan_sampah ?? 0),
    persen_penanganan: Number(row.persen_penanganan ?? 0),
    sampah_terkelola: Number(row.sampah_terkelola ?? 0),
    persen_terkelola: Number(row.persen_terkelola ?? 0),
    cluster: (Number(row.cluster) === 1 ? 1 : 0) as ClusterId,
    prioritas: (row.prioritas === "Prioritas Rendah"
      ? "Prioritas Rendah"
      : "Prioritas Tinggi") as PriorityLabel,
  };
}

export function DatasetProvider({ children }: { children: ReactNode }) {
  const [dbRecords, setDbRecords] = useState<WastePerformance[] | null>(null);
  const [allRecords, setAllRecords] =
    useState<WastePerformance[]>(DUMMY_WASTE_DATA);
  const [source, setSource] = useState<DatasetSource>("dummy");
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    const years = getSortedUniqueYears(DUMMY_WASTE_DATA);
    return years[0] ?? 2024;
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadFromSupabase = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setIsLoading(false);
      setSource("dummy");
      setAllRecords(DUMMY_WASTE_DATA);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const { data, error: fetchError } = await supabase
        .from("v_waste_performances")
        .select("*")
        .order("tahun", { ascending: false })
        .order("kabupaten_kota", { ascending: true });

      if (fetchError) {
        throw new Error(fetchError.message);
      }

      if (data && data.length > 0) {
        const normalized = data.map((row) =>
          normalizeSupabaseRow(row as Record<string, unknown>)
        );
        setDbRecords(normalized);
        setAllRecords(normalized);
        setSource("database");
        const years = getSortedUniqueYears(normalized);
        if (years.length > 0) {
          setSelectedYear((prev) => (years.includes(prev) ? prev : years[0]));
        }
      } else {
        setDbRecords(null);
        setAllRecords(DUMMY_WASTE_DATA);
        setSource("dummy");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Gagal mengambil data dari Supabase.";
      setError(`Menggunakan data lokal (${msg})`);
      setAllRecords(DUMMY_WASTE_DATA);
      setSource("dummy");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFromSupabase();
  }, [loadFromSupabase]);

  const availableYears = useMemo(
    () => getSortedUniqueYears(allRecords),
    [allRecords]
  );

  const records = useMemo(
    () => allRecords.filter((item) => item.tahun === selectedYear),
    [allRecords, selectedYear]
  );

  const setUploadedDataset = useCallback((uploadedRecords: WastePerformance[]) => {
    setAllRecords(uploadedRecords);
    setSource("upload");
    const years = getSortedUniqueYears(uploadedRecords);
    if (years.length > 0) {
      setSelectedYear(years[0]);
    }
  }, []);

  const resetToDefault = useCallback(() => {
    const fallback = dbRecords && dbRecords.length > 0 ? dbRecords : DUMMY_WASTE_DATA;
    const nextSource: DatasetSource =
      dbRecords && dbRecords.length > 0 ? "database" : "dummy";
    setAllRecords(fallback);
    setSource(nextSource);
    const years = getSortedUniqueYears(fallback);
    if (years.length > 0) {
      setSelectedYear(years[0]);
    }
  }, [dbRecords]);

  const value = useMemo<DatasetContextValue>(
    () => ({
      allRecords,
      records,
      availableYears,
      selectedYear,
      setSelectedYear,
      source,
      isLoading,
      error,
      setUploadedDataset,
      resetToDefault,
      refreshFromDatabase: loadFromSupabase,
    }),
    [
      allRecords,
      records,
      availableYears,
      selectedYear,
      source,
      isLoading,
      error,
      setUploadedDataset,
      resetToDefault,
      loadFromSupabase,
    ]
  );

  return (
    <DatasetContext.Provider value={value}>{children}</DatasetContext.Provider>
  );
}

export function useDataset(): DatasetContextValue {
  const ctx = useContext(DatasetContext);
  if (!ctx) {
    throw new Error("useDataset harus digunakan di dalam DatasetProvider");
  }
  return ctx;
}

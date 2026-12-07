import type {
  ClusterCentroid,
  ClusterId,
  KMeansResult,
  PriorityLabel,
  RegencyType,
  WasteInputRow,
  WastePerformance,
} from "@/types/waste";

type FeatureVector = [number, number, number];

/**
 * Parameter model K-Means terlatih (K=2) yang diekstrak dari `model_kmeans.joblib`.
 * Fitur: `%Sampah Terkelola(B+C)/A` yang dinormalisasi Min-Max pada rentang data 2019–2024.
 */
export const TRAINED_KMEANS_MODEL = {
  feature: "%Sampah Terkelola(B+C)/A",
  minTerkelola: 20.4,
  maxTerkelola: 99.76,
  centroid0Normalized: 0.24617926, // Cluster 0: Prioritas Tinggi (kinerja rendah)
  centroid1Normalized: 0.83252741, // Cluster 1: Prioritas Rendah (kinerja tinggi)
} as const;

export interface ClusterPrediction {
  cluster: ClusterId;
  prioritas: PriorityLabel;
  persenPengurangan: number;
  persenPenanganan: number;
  sampahTerkelola: number;
  persenTerkelola: number;
  distanceToC0: number;
  distanceToC1: number;
}

function safeDivide(numerator: number, denominator: number): number {
  if (!Number.isFinite(denominator) || denominator === 0) return 0;
  return numerator / denominator;
}

function inferRegencyType(name: string): RegencyType {
  return name.trim().toLowerCase().startsWith("kota") ? "Kota" : "Kabupaten";
}

/**
 * Memprediksi Cluster (0 atau 1) secara otomatis menggunakan centroid terlatih
 * dari `model_kmeans.joblib` berdasarkan nilai Timbulan, Pengurangan, dan Penanganan.
 */
export function predictClusterFromMetrics(
  timbulan: number,
  pengurangan: number,
  penanganan: number,
  overridePersenTerkelola?: number
): ClusterPrediction {
  const persenPengurangan = safeDivide(pengurangan, timbulan) * 100;
  const persenPenanganan = safeDivide(penanganan, timbulan) * 100;
  const sampahTerkelola = pengurangan + penanganan;
  const persenTerkelola =
    overridePersenTerkelola !== undefined &&
    Number.isFinite(overridePersenTerkelola)
      ? overridePersenTerkelola
      : safeDivide(sampahTerkelola, timbulan) * 100;

  const range =
    TRAINED_KMEANS_MODEL.maxTerkelola - TRAINED_KMEANS_MODEL.minTerkelola;
  const normalized =
    range === 0
      ? 0
      : (persenTerkelola - TRAINED_KMEANS_MODEL.minTerkelola) / range;

  const distanceToC0 = Math.abs(
    normalized - TRAINED_KMEANS_MODEL.centroid0Normalized
  );
  const distanceToC1 = Math.abs(
    normalized - TRAINED_KMEANS_MODEL.centroid1Normalized
  );

  const cluster: ClusterId = distanceToC0 <= distanceToC1 ? 0 : 1;
  const prioritas: PriorityLabel =
    cluster === 0 ? "Prioritas Tinggi" : "Prioritas Rendah";

  return {
    cluster,
    prioritas,
    persenPengurangan,
    persenPenanganan,
    sampahTerkelola,
    persenTerkelola,
    distanceToC0,
    distanceToC1,
  };
}

/**
 * Mengklasifikasikan seluruh baris input menggunakan model K-Means terlatih.
 */
export function predictWithTrainedModel(
  rows: WasteInputRow[]
): WastePerformance[] {
  return rows.map((row, index) => {
    const base = toBasePerformance(row, index);
    const prediction = predictClusterFromMetrics(
      base.timbulan_sampah,
      base.pengurangan_sampah,
      base.penanganan_sampah,
      base.persen_terkelola
    );

    return {
      ...base,
      cluster: prediction.cluster,
      prioritas: prediction.prioritas,
    };
  });
}

function euclideanDistance(a: FeatureVector, b: FeatureVector): number {
  const d0 = a[0] - b[0];
  const d1 = a[1] - b[1];
  const d2 = a[2] - b[2];
  return Math.sqrt(d0 * d0 + d1 * d1 + d2 * d2);
}

function minMaxNormalize(vectors: FeatureVector[]): FeatureVector[] {
  if (vectors.length === 0) return [];
  const dims = 3;
  const mins: FeatureVector = [Infinity, Infinity, Infinity];
  const maxs: FeatureVector = [-Infinity, -Infinity, -Infinity];

  for (const vec of vectors) {
    for (let d = 0; d < dims; d++) {
      if (vec[d] < mins[d]) mins[d] = vec[d];
      if (vec[d] > maxs[d]) maxs[d] = vec[d];
    }
  }

  return vectors.map((vec) => {
    const norm: FeatureVector = [0, 0, 0];
    for (let d = 0; d < dims; d++) {
      const range = maxs[d] - mins[d];
      norm[d] = range === 0 ? 0 : (vec[d] - mins[d]) / range;
    }
    return norm;
  });
}

function toBasePerformance(
  row: WasteInputRow,
  index: number
): Omit<WastePerformance, "cluster" | "prioritas"> {
  const timbulan = Number(row.timbulan_sampah) || 0;
  const pengurangan = Number(row.pengurangan_sampah) || 0;
  const penanganan = Number(row.penanganan_sampah) || 0;

  const persenPengurangan =
    row.persen_pengurangan !== undefined && Number.isFinite(row.persen_pengurangan)
      ? row.persen_pengurangan
      : safeDivide(pengurangan, timbulan) * 100;

  const persenPenanganan =
    row.persen_penanganan !== undefined && Number.isFinite(row.persen_penanganan)
      ? row.persen_penanganan
      : safeDivide(penanganan, timbulan) * 100;

  const sampahTerkelola =
    row.sampah_terkelola !== undefined && Number.isFinite(row.sampah_terkelola)
      ? row.sampah_terkelola
      : pengurangan + penanganan;

  const persenTerkelola =
    row.persen_terkelola !== undefined && Number.isFinite(row.persen_terkelola)
      ? row.persen_terkelola
      : safeDivide(sampahTerkelola, timbulan) * 100;

  return {
    id: `upload-${row.tahun}-${index + 1}`,
    province: row.provinsi?.trim() || "Kalimantan Timur",
    regency_id: index + 1,
    kabupaten_kota: row.kabupaten_kota.trim(),
    tipe_wilayah: inferRegencyType(row.kabupaten_kota),
    tahun: Number(row.tahun),
    timbulan_sampah: timbulan,
    pengurangan_sampah: pengurangan,
    persen_pengurangan: persenPengurangan,
    penanganan_sampah: penanganan,
    persen_penanganan: persenPenanganan,
    sampah_terkelola: sampahTerkelola,
    persen_terkelola: persenTerkelola,
  };
}

function computeCentroidRaw(
  items: WastePerformance[],
  cluster: ClusterId
): ClusterCentroid {
  const prioritas: PriorityLabel =
    cluster === 0 ? "Prioritas Tinggi" : "Prioritas Rendah";
  if (items.length === 0) {
    return {
      cluster,
      prioritas,
      timbulan_sampah: 0,
      pengurangan_sampah: 0,
      penanganan_sampah: 0,
    };
  }
  const count = items.length;
  return {
    cluster,
    prioritas,
    timbulan_sampah:
      items.reduce((sum, item) => sum + item.timbulan_sampah, 0) / count,
    pengurangan_sampah:
      items.reduce((sum, item) => sum + item.persen_pengurangan, 0) / count,
    penanganan_sampah:
      items.reduce((sum, item) => sum + item.persen_penanganan, 0) / count,
  };
}

/**
 * Melatih ulang K-Means (K=2) pada satu kelompok data (umumnya satu tahun).
 * Cluster 0 selalu dipetakan ke kinerja lebih rendah (Prioritas Tinggi),
 * dan Cluster 1 ke kinerja lebih tinggi (Prioritas Rendah).
 */
export function runKMeansForYear(
  rows: WasteInputRow[],
  maxIterations = 100
): KMeansResult {
  const baseItems = rows.map(toBasePerformance);
  if (baseItems.length === 0) {
    return { records: [], centroids: [], iterations: 0 };
  }

  if (baseItems.length === 1) {
    const single: WastePerformance = {
      ...baseItems[0],
      cluster: 0,
      prioritas: "Prioritas Tinggi",
    };
    return {
      records: [single],
      centroids: [computeCentroidRaw([single], 0)],
      iterations: 1,
    };
  }

  const rawVectors: FeatureVector[] = baseItems.map((item) => [
    item.timbulan_sampah,
    item.persen_pengurangan,
    item.persen_penanganan,
  ]);
  const normalized = minMaxNormalize(rawVectors);

  let minIdx = 0;
  let maxIdx = 0;
  for (let i = 1; i < baseItems.length; i++) {
    if (baseItems[i].persen_terkelola < baseItems[minIdx].persen_terkelola) {
      minIdx = i;
    }
    if (baseItems[i].persen_terkelola > baseItems[maxIdx].persen_terkelola) {
      maxIdx = i;
    }
  }
  if (minIdx === maxIdx) {
    maxIdx = (minIdx + 1) % baseItems.length;
  }

  let centroidA: FeatureVector = [...normalized[minIdx]];
  let centroidB: FeatureVector = [...normalized[maxIdx]];
  let assignments: number[] = new Array(baseItems.length).fill(0);
  let iterations = 0;

  for (let iter = 0; iter < maxIterations; iter++) {
    iterations = iter + 1;
    let changed = false;

    const nextAssignments = normalized.map((vec, idx) => {
      const distA = euclideanDistance(vec, centroidA);
      const distB = euclideanDistance(vec, centroidB);
      const assigned = distA <= distB ? 0 : 1;
      if (assigned !== assignments[idx]) {
        changed = true;
      }
      return assigned;
    });

    assignments = nextAssignments;
    if (!changed && iter > 0) {
      break;
    }

    const groupA = normalized.filter((_, idx) => assignments[idx] === 0);
    const groupB = normalized.filter((_, idx) => assignments[idx] === 1);

    if (groupA.length > 0) {
      centroidA = [
        groupA.reduce((s, v) => s + v[0], 0) / groupA.length,
        groupA.reduce((s, v) => s + v[1], 0) / groupA.length,
        groupA.reduce((s, v) => s + v[2], 0) / groupA.length,
      ];
    }
    if (groupB.length > 0) {
      centroidB = [
        groupB.reduce((s, v) => s + v[0], 0) / groupB.length,
        groupB.reduce((s, v) => s + v[1], 0) / groupB.length,
        groupB.reduce((s, v) => s + v[2], 0) / groupB.length,
      ];
    }
  }

  const group0Items = baseItems.filter((_, idx) => assignments[idx] === 0);
  const group1Items = baseItems.filter((_, idx) => assignments[idx] === 1);

  const avgScore = (items: typeof baseItems) => {
    if (items.length === 0) return 0;
    return (
      items.reduce(
        (sum, it) => sum + it.persen_pengurangan + it.persen_penanganan,
        0
      ) / items.length
    );
  };

  const swapLabels = avgScore(group0Items) > avgScore(group1Items);

  const records: WastePerformance[] = baseItems.map((item, idx) => {
    const rawGroup = assignments[idx];
    const cluster: ClusterId = (
      swapLabels ? (rawGroup === 0 ? 1 : 0) : rawGroup
    ) as ClusterId;
    const prioritas: PriorityLabel =
      cluster === 0 ? "Prioritas Tinggi" : "Prioritas Rendah";
    return {
      ...item,
      cluster,
      prioritas,
    };
  });

  const c0 = records.filter((r) => r.cluster === 0);
  const c1 = records.filter((r) => r.cluster === 1);

  return {
    records,
    centroids: [computeCentroidRaw(c0, 0), computeCentroidRaw(c1, 1)],
    iterations,
  };
}

/**
 * Mengelompokkan data berdasarkan tahun lalu melatih ulang K-Means (K=2) per tahun.
 */
export function runKMeansByYear(rows: WasteInputRow[]): WastePerformance[] {
  const byYear = new Map<number, WasteInputRow[]>();
  for (const row of rows) {
    const year = Number(row.tahun);
    const list = byYear.get(year) ?? [];
    list.push(row);
    byYear.set(year, list);
  }

  const allResults: WastePerformance[] = [];
  const sortedYears = Array.from(byYear.keys()).sort((a, b) => b - a);
  for (const year of sortedYears) {
    const yearRows = byYear.get(year) ?? [];
    const { records } = runKMeansForYear(yearRows);
    allResults.push(...records);
  }
  return allResults;
}

export type RegencyType = "Kabupaten" | "Kota";

export type ClusterId = 0 | 1;

export type PriorityLabel = "Prioritas Tinggi" | "Prioritas Rendah";

export type DatasetSource = "database" | "dummy" | "upload";

export interface Regency {
  id: number;
  province: string;
  name: string;
  type: RegencyType;
  region_code?: string | null;
}

/**
 * Representasi satu baris data dari view `v_waste_performances`
 * atau hasil pemrosesan K-Means di client-side.
 */
export interface WastePerformance {
  id: string;
  province: string;
  regency_id: number;
  kabupaten_kota: string;
  tipe_wilayah: RegencyType;
  region_code?: string | null;
  tahun: number;
  timbulan_sampah: number;
  pengurangan_sampah: number;
  persen_pengurangan: number;
  penanganan_sampah: number;
  persen_penanganan: number;
  sampah_terkelola: number;
  persen_terkelola: number;
  cluster: ClusterId;
  prioritas: PriorityLabel;
}

/**
 * Representasi baris mentah dari unggahan CSV/Excel sebelum atau saat validasi.
 */
export interface WasteInputRow {
  provinsi?: string;
  kabupaten_kota: string;
  tahun: number;
  timbulan_sampah: number;
  pengurangan_sampah: number;
  persen_pengurangan?: number;
  penanganan_sampah: number;
  persen_penanganan?: number;
  sampah_terkelola?: number;
  persen_terkelola?: number;
}

export interface ClusterCentroid {
  cluster: ClusterId;
  prioritas: PriorityLabel;
  timbulan_sampah: number;
  pengurangan_sampah: number;
  penanganan_sampah: number;
}

export interface KMeansResult {
  records: WastePerformance[];
  centroids: ClusterCentroid[];
  iterations: number;
}

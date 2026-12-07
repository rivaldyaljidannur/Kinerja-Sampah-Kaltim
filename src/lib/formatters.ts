import type { ClusterId } from "@/types/waste";

export function formatNumber(value: number, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits,
  }).format(value);
}

export function formatPercent(value: number, maximumFractionDigits = 2): string {
  return `${formatNumber(value, maximumFractionDigits)}%`;
}

export interface ClusterStyle {
  label: "Kinerja Rendah" | "Kinerja Tinggi";
  shortLabel: string;
  badgeClass: string;
  dotClass: string;
  fillHex: string;
  strokeHex: string;
}

export function getClusterStyle(cluster: ClusterId): ClusterStyle {
  if (cluster === 0) {
    return {
      label: "Kinerja Rendah",
      shortLabel: "Kinerja Rendah (C0)",
      badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
      dotClass: "bg-rose-500",
      fillHex: "#ef4444",
      strokeHex: "#b91c1c",
    };
  }
  return {
    label: "Kinerja Tinggi",
    shortLabel: "Kinerja Tinggi (C1)",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dotClass: "bg-emerald-500",
    fillHex: "#10b981",
    strokeHex: "#047857",
  };
}

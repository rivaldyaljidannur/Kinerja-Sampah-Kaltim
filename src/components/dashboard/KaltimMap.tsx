"use client";

import dynamic from "next/dynamic";

const KaltimMapClient = dynamic(
  () => import("@/components/dashboard/KaltimMapClient"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[510px] items-center justify-center rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500 shadow-sm">
        Memuat peta interaktif Kalimantan Timur...
      </div>
    ),
  }
);

export default function KaltimMap() {
  return <KaltimMapClient />;
}

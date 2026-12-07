"use client";

import type { ChangeEvent, DragEvent } from "react";
import { useState } from "react";

interface FileDropzoneProps {
  onFileSelected: (file: File) => void;
  isProcessing: boolean;
}

export default function FileDropzone({
  onFileSelected,
  isProcessing,
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelected(file);
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = "";
  };

  return (
    <label
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
        isDragging
          ? "border-emerald-500 bg-emerald-50/70"
          : "border-slate-300 bg-slate-50/60 hover:border-emerald-400 hover:bg-slate-50"
      } ${isProcessing ? "pointer-events-none opacity-60" : ""}`}
    >
      <input
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleChange}
        className="hidden"
        disabled={isProcessing}
      />
      <svg
        className="h-10 w-10 text-emerald-600"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.6}
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 16.5V9.75m0 0l3 3m-3-3l-3 3M6.75 19.5a4.5 4.5 0 01-1.41-8.775 5.25 5.25 0 0110.233-2.33 3 3 0 013.758 3.848A3.752 3.752 0 0118 19.5H6.75z"
        />
      </svg>
      <p className="mt-3 text-sm font-semibold text-slate-800">
        Klik untuk memilih file atau seret ke area ini
      </p>
      <p className="mt-1 text-xs text-slate-500">
        Mendukung format <code>.csv</code>, <code>.xlsx</code>, dan{" "}
        <code>.xls</code> (format standar / SIPSN)
      </p>
    </label>
  );
}

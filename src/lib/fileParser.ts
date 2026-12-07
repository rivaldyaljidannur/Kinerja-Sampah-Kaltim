import Papa from "papaparse";
import * as XLSX from "xlsx";
import type { WasteInputRow } from "@/types/waste";

export interface ParsedFileResult {
  rows: WasteInputRow[];
  errors: string[];
  fileName: string;
}

const REQUIRED_COLUMN_GROUPS: Array<{ label: string; aliases: string[] }> = [
  {
    label: "Kabupaten/Kota",
    aliases: ["kabupaten/kota", "kabupaten_kota", "kab/kota", "wilayah"],
  },
  {
    label: "Tahun",
    aliases: ["tahun", "year"],
  },
  {
    label: "Timbulan Sampah (A)",
    aliases: [
      "timbulan sampah tahunan (ton/tahun)(a)",
      "timbulan_sampah",
      "timbulan sampah",
      "timbulan",
    ],
  },
  {
    label: "Pengurangan Sampah (B)",
    aliases: [
      "pengurangan sampah tahunan (ton/tahun)(b)",
      "pengurangan_sampah",
      "pengurangan sampah",
      "pengurangan",
    ],
  },
  {
    label: "Penanganan Sampah (C)",
    aliases: [
      "penanganan sampah tahunan (ton/tahun)(c)",
      "penanganan_sampah",
      "penanganan sampah",
      "penanganan",
    ],
  },
];

function normalizeHeader(header: string): string {
  return header.trim().toLowerCase().replace(/\s+/g, " ");
}

function findColumnValue(
  record: Record<string, unknown>,
  candidates: string[]
): unknown {
  const entries = Object.entries(record);
  for (const candidate of candidates) {
    const target = normalizeHeader(candidate);
    const match = entries.find(([key]) => normalizeHeader(key) === target);
    if (match !== undefined) return match[1];
  }
  return undefined;
}

function validateRequiredHeaders(firstRecord: Record<string, unknown>): string[] {
  const normalizedKeys = new Set(Object.keys(firstRecord).map(normalizeHeader));
  const missing: string[] = [];

  for (const group of REQUIRED_COLUMN_GROUPS) {
    const found = group.aliases.some((alias) =>
      normalizedKeys.has(normalizeHeader(alias))
    );
    if (!found) {
      missing.push(group.label);
    }
  }

  return missing.map(
    (col) => `Kolom wajib "${col}" tidak ditemukan pada header file.`
  );
}

function parseNumeric(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === "string") {
    const cleaned = value.trim().replace(/,/g, "");
    if (!cleaned) return null;
    const num = Number(cleaned);
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

function mapRawRecords(
  rawRecords: Record<string, unknown>[],
  fileName: string
): ParsedFileResult {
  const rows: WasteInputRow[] = [];
  const errors: string[] = [];

  if (rawRecords.length === 0) {
    return {
      rows: [],
      errors: ["File kosong atau tidak memiliki baris data."],
      fileName,
    };
  }

  const headerErrors = validateRequiredHeaders(rawRecords[0]);
  if (headerErrors.length > 0) {
    return {
      rows: [],
      errors: headerErrors,
      fileName,
    };
  }

  const seenKeys = new Set<string>();
  const yearCounts = new Map<number, number>();

  rawRecords.forEach((raw, idx) => {
    const lineNum = idx + 2; // baris header = 1
    const provinsiRaw = findColumnValue(raw, ["provinsi", "province"]);
    const kabRaw = findColumnValue(raw, REQUIRED_COLUMN_GROUPS[0].aliases);
    const tahunRaw = findColumnValue(raw, REQUIRED_COLUMN_GROUPS[1].aliases);
    const timbulanRaw = findColumnValue(raw, REQUIRED_COLUMN_GROUPS[2].aliases);
    const penguranganRaw = findColumnValue(raw, REQUIRED_COLUMN_GROUPS[3].aliases);
    const penangananRaw = findColumnValue(raw, REQUIRED_COLUMN_GROUPS[4].aliases);

    const persenPenguranganRaw = findColumnValue(raw, [
      "%pengurangan sampah(b/a)",
      "persen_pengurangan",
    ]);
    const persenPenangananRaw = findColumnValue(raw, [
      "%penanganan sampah(c/a)",
      "persen_penanganan",
    ]);
    const terkelolaRaw = findColumnValue(raw, [
      "sampah terkelola tahunan (ton/tahun)(b+c)",
      "sampah_terkelola",
    ]);
    const persenTerkelolaRaw = findColumnValue(raw, [
      "%sampah terkelola(b+c)/a",
      "persen_terkelola",
    ]);

    const kabupatenKota = typeof kabRaw === "string" ? kabRaw.trim() : "";
    const tahun = parseNumeric(tahunRaw);
    const timbulan = parseNumeric(timbulanRaw);
    const pengurangan = parseNumeric(penguranganRaw);
    const penanganan = parseNumeric(penangananRaw);

    const rowErrors: string[] = [];

    if (!kabupatenKota) {
      rowErrors.push(`Baris ${lineNum}: Kolom Kabupaten/Kota kosong.`);
    }
    if (tahun === null || !Number.isInteger(tahun) || tahun < 2000 || tahun > 2100) {
      rowErrors.push(
        `Baris ${lineNum}${kabupatenKota ? ` (${kabupatenKota})` : ""}: Tahun harus bilangan bulat antara 2000–2100.`
      );
    }
    if (timbulan === null || timbulan <= 0) {
      rowErrors.push(
        `Baris ${lineNum}${kabupatenKota ? ` (${kabupatenKota})` : ""}: Timbulan Sampah harus angka > 0.`
      );
    }
    if (pengurangan === null || pengurangan < 0) {
      rowErrors.push(
        `Baris ${lineNum}${kabupatenKota ? ` (${kabupatenKota})` : ""}: Pengurangan Sampah harus angka ≥ 0.`
      );
    }
    if (penanganan === null || penanganan < 0) {
      rowErrors.push(
        `Baris ${lineNum}${kabupatenKota ? ` (${kabupatenKota})` : ""}: Penanganan Sampah harus angka ≥ 0.`
      );
    }

    if (rowErrors.length > 0) {
      errors.push(...rowErrors);
      return;
    }

    const validYear = Math.round(tahun!);
    const uniqueKey = `${kabupatenKota.toLowerCase()}::${validYear}`;
    if (seenKeys.has(uniqueKey)) {
      errors.push(
        `Baris ${lineNum} (${kabupatenKota}, ${validYear}): Data ganda untuk kabupaten/kota dan tahun yang sama.`
      );
      return;
    }
    seenKeys.add(uniqueKey);
    yearCounts.set(validYear, (yearCounts.get(validYear) ?? 0) + 1);

    const row: WasteInputRow = {
      provinsi:
        typeof provinsiRaw === "string" && provinsiRaw.trim()
          ? provinsiRaw.trim()
          : "Kalimantan Timur",
      kabupaten_kota: kabupatenKota,
      tahun: validYear,
      timbulan_sampah: timbulan!,
      pengurangan_sampah: pengurangan!,
      penanganan_sampah: penanganan!,
    };

    const pPengurangan = parseNumeric(persenPenguranganRaw);
    if (pPengurangan !== null) row.persen_pengurangan = pPengurangan;

    const pPenanganan = parseNumeric(persenPenangananRaw);
    if (pPenanganan !== null) row.persen_penanganan = pPenanganan;

    const terkelola = parseNumeric(terkelolaRaw);
    if (terkelola !== null) row.sampah_terkelola = terkelola;

    const pTerkelola = parseNumeric(persenTerkelolaRaw);
    if (pTerkelola !== null) row.persen_terkelola = pTerkelola;

    rows.push(row);
  });

  if (rows.length > 0 && rows.length < 2) {
    errors.push(
      "Minimal diperlukan 2 baris data yang valid untuk menjalankan K-Means (K=2)."
    );
  }

  for (const [year, count] of yearCounts.entries()) {
    if (count < 2) {
      errors.push(
        `Tahun ${year} hanya memiliki ${count} baris data. Minimal 2 wilayah per tahun diperlukan untuk klasterisasi K=2.`
      );
    }
  }

  return { rows, errors, fileName };
}

export async function parseWasteFile(file: File): Promise<ParsedFileResult> {
  const ext = file.name.split(".").pop()?.toLowerCase();

  if (ext === "csv") {
    const text = await file.text();
    const parsed = Papa.parse<Record<string, unknown>>(text, {
      header: true,
      skipEmptyLines: true,
    });
    if (parsed.errors.length > 0) {
      return {
        rows: [],
        errors: parsed.errors.map(
          (e) => `Error CSV baris ${(e.row ?? 0) + 1}: ${e.message}`
        ),
        fileName: file.name,
      };
    }
    return mapRawRecords(parsed.data, file.name);
  }

  if (ext === "xlsx" || ext === "xls") {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const firstSheetName = workbook.SheetNames[0];
    if (!firstSheetName) {
      return {
        rows: [],
        errors: ["Workbook Excel tidak memiliki sheet."],
        fileName: file.name,
      };
    }
    const sheet = workbook.Sheets[firstSheetName];
    const jsonRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
      defval: "",
    });
    return mapRawRecords(jsonRows, file.name);
  }

  return {
    rows: [],
    errors: [
      "Format file tidak didukung. Harap unggah file .csv, .xlsx, atau .xls.",
    ],
    fileName: file.name,
  };
}

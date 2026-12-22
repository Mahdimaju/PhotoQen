import { STUDIO_CONFIG } from "./studio-config.ts";
import type { Category } from "./types.ts";

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function formatRupiah(amount: number): string {
  return `Rp ${Math.round(amount).toLocaleString("id-ID")}`;
}

export function formatDateID(isoDate: string): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  return `${d} ${MONTHS_ID[m - 1] ?? ""} ${y}`;
}

export function formatMonthYearID(isoDate: string): string {
  const [y, m] = isoDate.slice(0, 10).split("-").map(Number);
  if (!y || !m) return isoDate;
  return `${MONTHS_ID[m - 1] ?? ""} ${y}`;
}

export function categoryLabel(category: Category): string {
  return category === "wisuda" ? "Wisuda" : "Nikahan";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function buildWaLink(message: string): string {
  const cleanPhone = STUDIO_CONFIG.whatsappNumber.replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function buildJournalWhatsAppUrl(params: {
  title: string;
  category: Category;
  location: string;
}): string {
  const msg = [
    `Halo ${STUDIO_CONFIG.name}, saya tertarik dengan gaya foto dari jurnal "${params.title}" (${categoryLabel(params.category)} di ${params.location}).`,
    "Boleh info ketersediaan jadwal dan paket yang serupa?",
  ].join(" ");
  return buildWaLink(msg);
}

export function buildCalculatorWhatsAppMessage(params: {
  category: Category;
  packageName: string;
  date: string | null;
  addons: string[];
  groupSize?: number;
  location: string;
  totalEstimate: number;
  notes?: string;
}): string {
  const lines = [
    `Halo ${STUDIO_CONFIG.name}, saya ingin cek slot dan konsultasi paket:`,
    `- Kategori: ${categoryLabel(params.category)}`,
    `- Paket dasar: ${params.packageName}`,
    `- Tanggal rencana: ${params.date ? formatDateID(params.date) : "Belum ditentukan"}`,
    `- Lokasi: ${params.location.trim() || "Banjarmasin / sekitarnya"}`,
  ];

  if (params.category === "wisuda" && params.groupSize && params.groupSize > 1) {
    lines.push(
      `- Jumlah peserta: ${params.groupSize} orang (estimasi patungan ${formatRupiah(
        Math.ceil(params.totalEstimate / params.groupSize)
      )}/orang)`
    );
  }

  if (params.addons.length > 0) {
    lines.push(`- Add-on pilihan: ${params.addons.join(", ")}`);
  }

  lines.push(`- Estimasi total: ${formatRupiah(params.totalEstimate)}`);

  if (params.notes?.trim()) {
    lines.push(`- Catatan: ${params.notes.trim()}`);
  }

  return lines.join("\n");
}

export function buildCalculatorWhatsAppUrl(
  params: Parameters<typeof buildCalculatorWhatsAppMessage>[0]
): string {
  return buildWaLink(buildCalculatorWhatsAppMessage(params));
}

export function buildQuickWhatsAppUrl(context: string): string {
  return buildWaLink(
    `Halo ${STUDIO_CONFIG.name}, saya baru melihat halaman ${context}. Boleh tanya jadwal kosong dan rekomendasi paket?`
  );
}

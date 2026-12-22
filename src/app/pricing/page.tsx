import type { Metadata } from "next";
import { Suspense } from "react";
import { PricingCalculatorClient } from "@/components/PricingCalculatorClient";
import { getBookedDates, getPackages } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Kalkulator Paket, Cek Jadwal & Pricelist PDF",
  description:
    "Hitung estimasi biaya foto wisuda solo, patungan grup, akad nikah, dan resepsi di Banjarmasin. Cek tanggal kosong secara langsung dan unduh pricelist PDF.",
};

export default async function PricingPage() {
  const [packages, bookedDates] = await Promise.all([
    getPackages(),
    getBookedDates(),
  ]);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[var(--muted)]">
          Memuat kalkulator paket dan jadwal...
        </div>
      }
    >
      <PricingCalculatorClient
        initialPackages={packages}
        initialBookedDates={bookedDates}
      />
    </Suspense>
  );
}

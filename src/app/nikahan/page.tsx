import type { Metadata } from "next";
import { CategoryLandingView } from "@/components/CategoryLandingView";
import {
  getLookbookData,
  getPackages,
  getProjectsWithPhotos,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fotografer Pernikahan Kalimantan Selatan",
  description:
    "Dokumentasi akad nikah dan resepsi pernikahan bergaya editorial hangat di Banjarmasin dan Kalimantan Selatan. Lihat jurnal penuh, color grading RAW ke Final, dan cek tanggal kosong.",
};

export default async function NikahanPage() {
  const [projects, packages, lookbook] = await Promise.all([
    getProjectsWithPhotos("nikahan"),
    getPackages("nikahan"),
    getLookbookData(),
  ]);

  const comparison = lookbook.beforeAfter.find((b) => b.category === "nikahan");

  return (
    <CategoryLandingView
      category="nikahan"
      projects={projects}
      packages={packages}
      comparison={comparison}
    />
  );
}

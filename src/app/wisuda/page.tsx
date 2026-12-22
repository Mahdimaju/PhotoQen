import type { Metadata } from "next";
import { CategoryLandingView } from "@/components/CategoryLandingView";
import {
  getLookbookData,
  getPackages,
  getProjectsWithPhotos,
} from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Fotografer Wisuda Banjarmasin",
  description:
    "Portofolio foto wisuda solo, keluarga, dan grup patungan kampus di Banjarmasin dan Banjarbaru. Lengkap dengan lookbook, jurnal sesi, dan kalkulator paket.",
};

export default async function WisudaPage() {
  const [projects, packages, lookbook] = await Promise.all([
    getProjectsWithPhotos("wisuda"),
    getPackages("wisuda"),
    getLookbookData(),
  ]);

  const comparison = lookbook.beforeAfter.find((b) => b.category === "wisuda");

  return (
    <CategoryLandingView
      category="wisuda"
      projects={projects}
      packages={packages}
      comparison={comparison}
    />
  );
}

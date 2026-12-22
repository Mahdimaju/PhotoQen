import type { Metadata } from "next";
import { Suspense } from "react";
import { LookbookClient } from "@/components/LookbookClient";
import { getLookbookData } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Digital Lookbook & Color Grading",
  description:
    "Jelajahi etalase foto wisuda dan pernikahan PhotoQen dengan filter mood cahaya serta komparasi interaktif RAW vs Final Color Grading.",
};

export default async function LookbookPage() {
  const { items, beforeAfter } = await getLookbookData();

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-[var(--muted)]">
          Memuat arsip lookbook...
        </div>
      }
    >
      <LookbookClient items={items} beforeAfter={beforeAfter} />
    </Suspense>
  );
}

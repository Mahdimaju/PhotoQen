import type { Metadata } from "next";
import Link from "next/link";
import { ClientGalleryView } from "@/components/ClientGalleryView";
import { createSignedMediaToken } from "@/lib/signing";
import { getClientGalleryByCode } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Galeri Privat Klien",
  robots: { index: false, follow: false },
};

export default async function ClientCodeGalleryPage(context: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await context.params;
  const gallery = await getClientGalleryByCode(decodeURIComponent(code));

  if (!gallery) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-8">
          <h1 className="font-editorial text-3xl font-semibold text-[var(--ink)]">
            Kode akses tidak ditemukan
          </h1>
          <p className="mt-3 text-sm text-[var(--muted)]">
            Galeri dengan kode{" "}
            <strong className="font-semibold text-[var(--ink)]">{code}</strong>{" "}
            tidak tersedia atau sudah kedaluwarsa. Periksa kembali pesan dari
            fotografer atau coba galeri demo.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/client"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)]"
            >
              Masukkan Kode Lain
            </Link>
            <Link
              href="/client/DEMO-WISUDA"
              className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)]"
            >
              Coba DEMO-WISUDA
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const photosWithSignedUrls = gallery.photos.map((photo) => {
    const webToken = createSignedMediaToken({
      code: gallery.access_code,
      photoId: photo.id,
      quality: "web",
    });
    const originalToken = createSignedMediaToken({
      code: gallery.access_code,
      photoId: photo.id,
      quality: "original",
    });
    return {
      ...photo,
      signed_web_download: `/api/media/download?token=${encodeURIComponent(webToken)}`,
      signed_original_download: `/api/media/download?token=${encodeURIComponent(originalToken)}`,
    };
  });

  return (
    <ClientGalleryView
      initialGallery={{
        ...gallery,
        photos: photosWithSignedUrls,
      }}
    />
  );
}

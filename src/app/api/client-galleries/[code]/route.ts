import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createSignedMediaToken } from "@/lib/signing";
import {
  deleteClientGallery,
  getClientGalleryByCode,
  updateClientGallery,
} from "@/lib/store";
import type { GalleryStatus } from "@/lib/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const gallery = await getClientGalleryByCode(code);
  if (!gallery) {
    return NextResponse.json(
      { error: "Kode akses galeri tidak ditemukan. Periksa kembali kode dari fotografer." },
      { status: 404 }
    );
  }

  // Attach short-lived signed download URLs (15 min TTL) per PRD Section 8.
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

  return NextResponse.json({
    gallery: {
      ...gallery,
      photos: photosWithSignedUrls,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  const { code } = await context.params;
  let body: {
    status?: GalleryStatus;
    max_selection?: number;
    expires_at?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const updated = await updateClientGallery(code, body);
  if (!updated) {
    return NextResponse.json({ error: "Galeri tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ gallery: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }
  const { code } = await context.params;
  const ok = await deleteClientGallery(code);
  if (!ok) {
    return NextResponse.json({ error: "Galeri tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}

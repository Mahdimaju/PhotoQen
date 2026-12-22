import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { verifySignedMediaToken } from "@/lib/signing";
import { getClientGalleryByCode } from "@/lib/store";

const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), "public", "images");

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");
  if (!token) {
    return NextResponse.json({ error: "Token unduhan tidak tersedia." }, { status: 401 });
  }

  const claims = verifySignedMediaToken(token);
  if (!claims) {
    return NextResponse.json(
      { error: "Tautan unduhan tidak valid atau sudah kedaluwarsa. Muat ulang galeri." },
      { status: 403 }
    );
  }

  const gallery = await getClientGalleryByCode(claims.code);
  const photo = gallery?.photos.find((p) => p.id === claims.photoId);
  if (!gallery || !photo) {
    return NextResponse.json({ error: "Media tidak ditemukan." }, { status: 404 });
  }

  const targetUrl =
    claims.quality === "original" ? photo.original_url : photo.web_url;
  if (!targetUrl.startsWith("/images/")) {
    return NextResponse.json({ error: "Sumber media tidak didukung." }, { status: 400 });
  }

  const filename = path.basename(targetUrl);
  const fullPath = path.resolve(PUBLIC_IMAGES_DIR, filename);
  if (!fullPath.startsWith(PUBLIC_IMAGES_DIR)) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const fileBuf = await fs.readFile(fullPath);
    const ext = path.extname(filename).toLowerCase();
    const contentType =
      ext === ".png"
        ? "image/png"
        : ext === ".webp"
          ? "image/webp"
          : "image/jpeg";
    const downloadName = `PhotoQen-${gallery.access_code}-${photo.id}-${claims.quality}${ext || ".jpg"}`;

    return new NextResponse(new Uint8Array(fileBuf), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `attachment; filename="${downloadName}"`,
        "Cache-Control": "private, max-age=300",
      },
    });
  } catch {
    return NextResponse.json({ error: "File foto belum tersedia." }, { status: 404 });
  }
}

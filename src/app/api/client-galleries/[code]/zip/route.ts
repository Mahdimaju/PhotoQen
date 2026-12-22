import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getClientGalleryByCode } from "@/lib/store";
import { createZipArchive } from "@/lib/zip";

const PUBLIC_IMAGES_DIR = path.resolve(process.cwd(), "public", "images");

function resolveSafeLocalImage(publicPath: string): string | null {
  if (!publicPath.startsWith("/images/")) return null;
  const filename = path.basename(publicPath);
  const full = path.resolve(PUBLIC_IMAGES_DIR, filename);
  if (!full.startsWith(PUBLIC_IMAGES_DIR)) return null;
  return full;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const gallery = await getClientGalleryByCode(code);
  if (!gallery) {
    return NextResponse.json({ error: "Galeri tidak ditemukan." }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  const quality = searchParams.get("quality") === "original" ? "original" : "web";
  const scope = searchParams.get("scope") === "selected" ? "selected" : "all";

  const targetPhotos =
    scope === "selected"
      ? gallery.photos.filter((p) => p.is_selected)
      : gallery.photos;

  if (targetPhotos.length === 0) {
    return NextResponse.json(
      { error: "Belum ada foto pilihan untuk diunduh." },
      { status: 400 }
    );
  }

  const entries: { name: string; data: Buffer }[] = [];
  for (let i = 0; i < targetPhotos.length; i++) {
    const photo = targetPhotos[i];
    const sourceUrl = quality === "original" ? photo.original_url : photo.web_url;
    const localPath = resolveSafeLocalImage(sourceUrl);
    if (!localPath) continue;
    try {
      const data = await fs.readFile(localPath);
      const ext = path.extname(localPath) || ".jpg";
      const safeTitle = photo.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      entries.push({
        name: `${String(i + 1).padStart(2, "0")}-${safeTitle}-${quality}${ext}`,
        data,
      });
    } catch {
      // Skip missing file gracefully rather than crashing the whole archive.
    }
  }

  if (entries.length === 0) {
    return NextResponse.json(
      { error: "File foto belum tersedia untuk diarsipkan." },
      { status: 404 }
    );
  }

  const zipBuffer = createZipArchive(entries);
  const filename = `PhotoQen-${gallery.access_code}-${scope}-${quality}.zip`;

  return new NextResponse(new Uint8Array(zipBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

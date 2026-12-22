import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createClientGallery, getAllClientGalleries } from "@/lib/store";
import type { Category, GalleryStatus } from "@/lib/types";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }
  const galleries = await getAllClientGalleries();
  return NextResponse.json({ galleries });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  let body: {
    client_name?: string;
    category?: Category;
    access_code?: string;
    max_selection?: number;
    expires_at?: string;
    status?: GalleryStatus;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!body.client_name?.trim()) {
    return NextResponse.json({ error: "Nama klien wajib diisi." }, { status: 400 });
  }
  const category: Category = body.category === "nikahan" ? "nikahan" : "wisuda";
  const expiresAt =
    body.expires_at ||
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();

  try {
    const gallery = await createClientGallery({
      client_name: body.client_name,
      category,
      access_code: body.access_code,
      max_selection: Number(body.max_selection) || 10,
      expires_at: expiresAt,
      status: body.status || "proofing",
    });
    return NextResponse.json({ gallery }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal membuat galeri." },
      { status: 409 }
    );
  }
}

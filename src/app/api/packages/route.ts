import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getPackages, updatePackage } from "@/lib/store";
import type { Category, PackageAddon } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cat = searchParams.get("category");
  const category: Category | undefined =
    cat === "wisuda" || cat === "nikahan" ? cat : undefined;
  const packages = await getPackages(category);
  return NextResponse.json({ packages });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  let body: {
    id?: string;
    name?: string;
    tagline?: string;
    duration?: string;
    starting_price?: number;
    features?: string[];
    addons?: PackageAddon[];
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "ID paket wajib diisi." }, { status: 400 });
  }

  const updated = await updatePackage(body.id, {
    name: body.name,
    tagline: body.tagline,
    duration: body.duration,
    starting_price: body.starting_price,
    features: body.features,
    addons: body.addons,
  });

  if (!updated) {
    return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
  }

  return NextResponse.json({ package: updated });
}

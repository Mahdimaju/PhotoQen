import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { createProject, getProjectsWithPhotos } from "@/lib/store";
import type { Category, MoodTag } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const cat = searchParams.get("category");
  const category: Category | undefined =
    cat === "wisuda" || cat === "nikahan" ? cat : undefined;

  const projects = await getProjectsWithPhotos(category);
  return NextResponse.json({ projects });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  let body: {
    title?: string;
    category?: Category;
    location?: string;
    event_date?: string;
    summary?: string;
    client_testimonial?: string;
    testimonial_author?: string;
    cover_image_url?: string;
    is_featured?: boolean;
    mood_tags?: MoodTag[];
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!body.title?.trim() || !body.location?.trim() || !body.event_date) {
    return NextResponse.json(
      { error: "Judul, lokasi, dan tanggal acara wajib diisi." },
      { status: 400 }
    );
  }
  if (body.category !== "wisuda" && body.category !== "nikahan") {
    return NextResponse.json({ error: "Kategori harus wisuda atau nikahan." }, { status: 400 });
  }

  const created = await createProject({
    title: body.title,
    category: body.category,
    location: body.location,
    event_date: body.event_date,
    summary: body.summary || "",
    client_testimonial: body.client_testimonial || "",
    testimonial_author: body.testimonial_author || "",
    cover_image_url: body.cover_image_url || "/images/wisuda-hero.jpg",
    is_featured: Boolean(body.is_featured),
    mood_tags: Array.isArray(body.mood_tags) ? body.mood_tags : ["Golden Hour"],
  });

  return NextResponse.json({ project: created }, { status: 201 });
}

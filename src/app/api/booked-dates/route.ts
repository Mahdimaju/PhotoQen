import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteBookedDate, getBookedDates, upsertBookedDate } from "@/lib/store";
import type { BookedDateStatus, Category } from "@/lib/types";

export async function GET() {
  const dates = await getBookedDates();
  return NextResponse.json({ dates });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  let body: {
    date?: string;
    category?: Category;
    status?: BookedDateStatus;
    notes?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!body.date || !/^\d{4}-\d{2}-\d{2}$/.test(body.date)) {
    return NextResponse.json(
      { error: "Format tanggal wajib YYYY-MM-DD." },
      { status: 400 }
    );
  }
  const category: Category = body.category === "wisuda" ? "wisuda" : "nikahan";
  const status: BookedDateStatus =
    body.status === "blocked" ? "blocked" : "booked";

  const entry = await upsertBookedDate({
    date: body.date,
    category,
    status,
    notes: body.notes || "",
  });

  return NextResponse.json({ date: entry }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date");
  if (!date) {
    return NextResponse.json({ error: "Parameter date wajib diisi." }, { status: 400 });
  }
  await deleteBookedDate(date);
  return NextResponse.json({ deleted: true });
}

import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { deleteProject, updateProject } from "@/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  const { id } = await context.params;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  const updated = await updateProject(id, body);
  if (!updated) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ project: updated });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Akses admin diperlukan." }, { status: 401 });
  }

  const { id } = await context.params;
  const removed = await deleteProject(id);
  if (!removed) {
    return NextResponse.json({ error: "Proyek tidak ditemukan." }, { status: 404 });
  }
  return NextResponse.json({ deleted: true });
}

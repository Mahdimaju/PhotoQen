import { NextResponse } from "next/server";
import { updateClientPhotoSelection } from "@/lib/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  let body: {
    photoId?: string;
    is_selected?: boolean;
    client_note?: string | null;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body JSON tidak valid." }, { status: 400 });
  }

  if (!body.photoId) {
    return NextResponse.json({ error: "photoId wajib diisi." }, { status: 400 });
  }

  const result = await updateClientPhotoSelection(code, body.photoId, {
    is_selected: body.is_selected,
    client_note: body.client_note,
  });

  if ("error" in result) {
    const status = result.error?.includes("tidak ditemukan") ? 404 : 400;
    return NextResponse.json({ error: result.error }, { status });
  }

  return NextResponse.json(result);
}

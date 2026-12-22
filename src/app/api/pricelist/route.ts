import { NextResponse } from "next/server";
import { buildPricelistPdf } from "@/lib/pdf";
import { getPackages } from "@/lib/store";

export async function GET() {
  const packages = await getPackages();
  const pdfBuffer = buildPricelistPdf(packages);

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="PhotoQen-Pricelist.pdf"',
      "Cache-Control": "no-store",
    },
  });
}

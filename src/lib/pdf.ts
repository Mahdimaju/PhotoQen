import { formatRupiah, categoryLabel } from "./format.ts";
import { STUDIO_CONFIG } from "./studio-config.ts";
import type { StudioPackage } from "./types.ts";

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

// Generates a valid single- or multi-page PDF 1.4 pricelist directly from active studio packages.
export function buildPricelistPdf(packages: StudioPackage[]): Buffer {
  const lines: { text: string; size: number; bold?: boolean; gap?: number }[] = [
    { text: `${STUDIO_CONFIG.name} - Daftar Paket Fotografi (Contoh)`, size: 18, bold: true, gap: 24 },
    { text: `${STUDIO_CONFIG.city}, ${STUDIO_CONFIG.region} | WA: ${STUDIO_CONFIG.whatsappDisplay}`, size: 10, gap: 18 },
    { text: "Catatan: Harga berikut adalah data contoh studio dan dapat disesuaikan di Dashboard Admin.", size: 9, gap: 22 },
  ];

  for (const cat of ["wisuda", "nikahan"] as const) {
    lines.push({ text: `KATEGORI ${categoryLabel(cat).toUpperCase()}`, size: 13, bold: true, gap: 20 });
    const filtered = packages.filter((p) => p.category === cat);
    for (const pkg of filtered) {
      lines.push({
        text: `${pkg.name} (${pkg.duration}) - Mulai ${formatRupiah(pkg.starting_price)}`,
        size: 11,
        bold: true,
        gap: 15,
      });
      for (const feat of pkg.features) {
        lines.push({ text: `  * ${feat}`, size: 9.5, gap: 13 });
      }
      if (pkg.addons.length > 0) {
        const addonText = pkg.addons
          .map((a) => `${a.name} (+${formatRupiah(a.price)}/${a.unit})`)
          .join(", ");
        lines.push({ text: `  Add-on: ${addonText}`, size: 9, gap: 16 });
      }
    }
    lines.push({ text: "", size: 8, gap: 10 });
  }

  // Split lines into pages (A4: 595 x 842 pt)
  const pages: string[] = [];
  let y = 790;
  let stream = "";

  const flushPage = () => {
    if (stream.trim()) pages.push(stream);
    stream = "";
    y = 790;
  };

  for (const line of lines) {
    if (y < 70) flushPage();
    if (line.text) {
      const font = line.bold ? "/F2" : "/F1";
      stream += `BT ${font} ${line.size} Tf 50 ${y} Td (${escapePdfText(line.text)}) Tj ET\n`;
    }
    y -= line.gap ?? 14;
  }
  flushPage();

  const objects: string[] = [];
  const addObj = (body: string) => {
    objects.push(body);
    return objects.length;
  };

  const fontRegularId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontBoldId = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");

  const pageIds: number[] = [];
  const pagesObjPlaceholderIndex = addObj(""); // updated after pages are known
  const pagesObjId = pagesObjPlaceholderIndex;

  for (const content of pages) {
    const contentBuf = Buffer.from(content, "utf8");
    const contentId = addObj(
      `<< /Length ${contentBuf.length} >>\nstream\n${content}endstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
    );
    pageIds.push(pageId);
  }

  objects[pagesObjId - 1] = `<< /Type /Pages /Kids [${pageIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageIds.length} >>`;

  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`);

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

import test from "node:test";
import assert from "node:assert/strict";
import {
  createAdminSessionToken,
  createSignedMediaToken,
  verifyAdminPassword,
  verifyAdminSessionToken,
  verifySignedMediaToken,
} from "../src/lib/signing.ts";
import { createZipArchive } from "../src/lib/zip.ts";
import { buildPricelistPdf } from "../src/lib/pdf.ts";
import {
  buildCalculatorWhatsAppMessage,
  buildJournalWhatsAppUrl,
  formatRupiah,
} from "../src/lib/format.ts";
import { createSeedData } from "../src/data/seed.ts";

test("signed media tokens validate cleanly and reject tampered or expired tokens", () => {
  const token = createSignedMediaToken(
    { code: "DEMO-WISUDA", photoId: "cp-w-1", quality: "original" },
    60
  );
  const claims = verifySignedMediaToken(token);
  assert.ok(claims);
  assert.equal(claims.code, "DEMO-WISUDA");
  assert.equal(claims.quality, "original");

  const tampered = `${token.slice(0, -2)}AA`;
  assert.equal(verifySignedMediaToken(tampered), null);

  const expired = createSignedMediaToken(
    { code: "DEMO-WISUDA", photoId: "cp-w-1", quality: "web" },
    -10
  );
  assert.equal(verifySignedMediaToken(expired), null);
});

test("admin auth password and signed session token round-trip", () => {
  assert.equal(verifyAdminPassword("photoqen-admin"), true);
  assert.equal(verifyAdminPassword("wrong-pin"), false);
  const session = createAdminSessionToken(60);
  assert.equal(verifyAdminSessionToken(session), true);
  assert.equal(verifyAdminSessionToken(`${session}x`), false);
});

test("createZipArchive emits valid local file header and EOCD structure", () => {
  const payload = Buffer.from("sample-jpeg-bytes", "utf8");
  const zip = createZipArchive([{ name: "01-frame-web.jpg", data: payload }]);
  assert.equal(zip.readUInt32LE(0), 0x04034b50);
  assert.ok(zip.includes(Buffer.from("01-frame-web.jpg", "utf8")));
  assert.ok(zip.includes(payload));
  const eocdOffset = zip.length - 22;
  assert.equal(zip.readUInt32LE(eocdOffset), 0x06054b50);
  assert.equal(zip.readUInt16LE(eocdOffset + 8), 1);
});

test("buildPricelistPdf outputs valid PDF 1.4 document with studio packages", () => {
  const seed = createSeedData();
  const pdf = buildPricelistPdf(seed.packages);
  const text = pdf.toString("utf8");
  assert.ok(text.startsWith("%PDF-1.4\n"));
  assert.ok(text.includes("PhotoQen"));
  assert.ok(text.includes("Wisuda Personal"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});

test("WhatsApp message builders format Rupiah and group split accurately", () => {
  assert.equal(formatRupiah(450000), "Rp 450.000");

  const msg = buildCalculatorWhatsAppMessage({
    category: "wisuda",
    packageName: "Wisuda Grup / Patungan",
    date: "2027-01-20",
    addons: ["Express edit 24 jam"],
    groupSize: 4,
    location: "ULM Banjarmasin",
    totalEstimate: 950000,
  });
  assert.ok(msg.includes("20 Januari 2027"));
  assert.ok(msg.includes("4 orang"));
  assert.ok(msg.includes("Rp 237.500/orang"));
  assert.ok(msg.includes("Rp 950.000"));

  const url = buildJournalWhatsAppUrl({
    title: "Akad Pagi",
    category: "nikahan",
    location: "Banjarmasin",
  });
  assert.ok(url.startsWith("https://wa.me/"));
  assert.ok(decodeURIComponent(url).includes("Akad Pagi"));
});

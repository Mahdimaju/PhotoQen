import type { Metadata } from "next";
import { ClientAccessForm } from "@/components/ClientAccessForm";

export const metadata: Metadata = {
  title: "Portal Galeri Privat Klien",
  description:
    "Masukkan kode akses galeri privat PhotoQen untuk memilih foto tahap retouch dan mengunduh hasil akhir resolusi penuh.",
};

export default function ClientPortalPage() {
  return <ClientAccessForm />;
}

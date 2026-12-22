export const STUDIO_CONFIG = {
  name: "PhotoQen",
  tagline: "Fotografi Wisuda & Pernikahan",
  city: "Banjarmasin",
  region: "Kalimantan Selatan",
  coverageArea: "Banjarmasin, Banjarbaru, Martapura, dan seluruh Kalimantan Selatan",
  whatsappNumber:
    process.env.NEXT_PUBLIC_STUDIO_WHATSAPP || "6281200000000",
  whatsappDisplay: "+62 812-0000-0000 (Placeholder Config)",
  instagramHandle: "@photoqen.studio",
  email: "halo@photoqen.example",
  demoCodes: [
    { code: "DEMO-WISUDA", label: "Contoh Galeri Wisuda (Proofing)" },
    { code: "DEMO-NIKAH", label: "Contoh Galeri Nikahan (Siap Unduh)" },
  ],
  demoNotice:
    "Sesi portofolio, kutipan klien, daftar harga, dan galeri DEMO di web ini adalah data contoh terlabel untuk pratinjau alur studio.",
} as const;

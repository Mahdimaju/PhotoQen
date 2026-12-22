import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <p className="text-xs font-semibold text-[var(--accent)]">404</p>
      <h1 className="font-editorial mt-2 text-4xl font-semibold text-[var(--ink)]">
        Halaman tidak ditemukan.
      </h1>
      <p className="mt-3 text-sm text-[var(--muted)]">
        Tautan yang kamu buka mungkin sudah dipindahkan atau jurnal telah
        diarsipkan.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)]"
        >
          Kembali ke Beranda
        </Link>
        <Link
          href="/lookbook"
          className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-[var(--border-control)] px-5 text-sm font-medium text-[var(--ink)]"
        >
          Buka Lookbook
        </Link>
      </div>
    </div>
  );
}

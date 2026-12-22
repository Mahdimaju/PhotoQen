"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LockIcon } from "./Icons";
import { STUDIO_CONFIG } from "@/lib/studio-config";

export function ClientAccessForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) {
      setError("Masukkan kode akses galeri terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/client-galleries/${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(
          data.error ||
            "Kode akses tidak ditemukan. Pastikan penulisan huruf dan tanda hubung sudah benar."
        );
        return;
      }
      router.push(`/client/${encodeURIComponent(cleaned)}`);
    } catch {
      setError("Gagal terhubung ke server. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="rounded-[2px] border border-[var(--border-subtle)] bg-[var(--surface)] p-6 sm:p-10">
        <div className="inline-flex h-11 w-11 items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] text-[var(--accent)]">
          <LockIcon className="h-5 w-5" />
        </div>

        <h1 className="font-editorial mt-5 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
          Masuk ke Galeri Privat Klien
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--muted)]">
          Masukkan kode akses unik yang dikirimkan fotografer untuk memilih foto
          tahap retouch (proofing) dan mengunduh hasil akhir resolusi web maupun
          cetak.
        </p>

        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
          <div>
            <label
              htmlFor="access-code-input"
              className="block text-sm font-semibold text-[var(--ink)]"
            >
              Kode Akses Galeri
            </label>
            <input
              id="access-code-input"
              name="accessCode"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                if (error) setError(null);
              }}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? "access-code-error" : "access-code-hint"}
              placeholder="Contoh: DEMO-WISUDA"
              className="mt-2 min-h-[48px] w-full rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-4 text-base font-medium uppercase tracking-wider text-[var(--ink)] placeholder:normal-case placeholder:tracking-normal placeholder:text-[var(--muted)]"
            />
            <p
              id="access-code-hint"
              className="mt-1.5 text-xs text-[var(--muted)]"
            >
              Kode tidak membedakan huruf besar atau kecil.
            </p>
            {error && (
              <p
                id="access-code-error"
                role="alert"
                className="mt-2 rounded-[2px] border border-[var(--status-booked)] bg-[var(--status-booked-bg)] px-3 py-2 text-xs font-medium text-[var(--status-booked)]"
              >
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[3px] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
          >
            {loading ? "Memeriksa kode akses..." : "Buka Galeri Privat"}
          </button>
        </form>

        {/* Honest Demo Preview Access */}
        <div className="mt-8 border-t border-[var(--border-subtle)] pt-6">
          <p className="text-xs font-semibold text-[var(--ink)]">
            Ingin mencoba alur Client Delivery Hub? (Galeri Demo)
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">
            Gunakan salah satu kode demo di bawah untuk menguji fitur seleksi
            foto favorit, catatan retouch, dan unduh ZIP.
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            {STUDIO_CONFIG.demoCodes.map((demo) => (
              <Link
                key={demo.code}
                href={`/client/${demo.code}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[var(--border-control)] bg-[var(--bg)] px-3.5 text-xs font-semibold text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                <span>{demo.code}</span>
                <span className="font-normal text-[var(--muted)]">
                  ({demo.label})
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

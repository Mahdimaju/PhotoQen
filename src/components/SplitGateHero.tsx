"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export function SplitGateHero() {
  const [activeSide, setActiveSide] = useState<"wisuda" | "nikahan" | null>(null);

  const leftGrow =
    activeSide === "wisuda"
      ? "lg:flex-[1.35]"
      : activeSide === "nikahan"
        ? "lg:flex-[0.8]"
        : "lg:flex-1";

  const rightGrow =
    activeSide === "nikahan"
      ? "lg:flex-[1.35]"
      : activeSide === "wisuda"
        ? "lg:flex-[0.8]"
        : "lg:flex-1";

  return (
    <section
      aria-label="Pilih kategori fotografi Wisuda atau Nikahan"
      className="relative border-b border-[var(--border-subtle)] bg-[#141210]"
    >
      <h1 className="sr-only">
        PhotoQen Studio Fotografi Wisuda dan Pernikahan Banjarmasin
      </h1>

      <div className="flex flex-col lg:min-h-[calc(100dvh-4rem)] lg:flex-row">
        {/* Left Gate: Wisuda */}
        <article
          onMouseEnter={() => setActiveSide("wisuda")}
          onMouseLeave={() => setActiveSide(null)}
          onFocus={() => setActiveSide("wisuda")}
          onBlur={() => setActiveSide(null)}
          className={`group relative flex min-h-[390px] sm:min-h-[450px] flex-col justify-end overflow-hidden border-b border-white/15 transition-[flex-grow] duration-500 ease-out lg:min-h-0 lg:border-r lg:border-b-0 ${leftGrow}`}
        >
          <Image
            src="/images/wisuda-hero.jpg"
            alt="Potret wisudawan di koridor kampus pada cahaya sore hari"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#14110F]/95 via-[#14110F]/55 to-[#14110F]/20"
          />

          <div className="relative z-10 p-6 sm:p-10 lg:p-12">
            <p className="text-xs font-semibold tracking-wider text-[#F0B89A]">
              01 / SESI KAMPUS SOLO &amp; GRUP
            </p>
            <h2 className="mt-2 font-ui text-[clamp(2.25rem,5vw,3.75rem)] leading-[1.05] font-bold tracking-tight text-white">
              Wisuda
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#EBE5DC] sm:text-base">
              Potret tajam dan candid merayakan kelulusan bersama keluarga atau
              patungan sahabat seangkatan. Alur pesan cepat dengan simulasi
              biaya transparan.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/wisuda"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-white px-5 text-sm font-semibold text-[#181615] transition-colors hover:bg-[#F0DFD3]"
              >
                Masuk Portofolio Wisuda
              </Link>
              <Link
                href="/pricing?category=wisuda"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-white/75 bg-[#14110F]/60 px-4 text-sm font-medium text-white transition-colors hover:border-white hover:bg-[#14110F]/85"
              >
                Hitung Patungan
              </Link>
            </div>
          </div>
        </article>

        {/* Right Gate: Nikahan */}
        <article
          onMouseEnter={() => setActiveSide("nikahan")}
          onMouseLeave={() => setActiveSide(null)}
          onFocus={() => setActiveSide("nikahan")}
          onBlur={() => setActiveSide(null)}
          className={`group relative flex min-h-[390px] sm:min-h-[450px] flex-col justify-end overflow-hidden transition-[flex-grow] duration-500 ease-out lg:min-h-0 ${rightGrow}`}
        >
          <Image
            src="/images/nikah-hero.jpg"
            alt="Pasangan pengantin Indonesia pada prosesi akad nikah hangat di pendopo kayu"
            fill
            priority
            fetchPriority="high"
            sizes="(max-width: 1024px) 100vw, 55vw"
            className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#14110F]/95 via-[#14110F]/55 to-[#14110F]/20"
          />

          <div className="relative z-10 p-6 sm:p-10 lg:p-12">
            <p className="text-xs font-semibold tracking-wider text-[#F0B89A]">
              02 / DOKUMENTASI AKAD &amp; RESEPSI
            </p>
            <h2 className="font-editorial mt-2 text-[clamp(2.6rem,5.4vw,4.25rem)] leading-[1] font-semibold italic text-white">
              Nikahan
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#EBE5DC] sm:text-base">
              Cerita utuh dari ketenangan ruang persiapan, prosesi akad yang
              khidmat, hingga kebersamaan keluarga dalam warna yang hangat dan
              konsisten.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/nikahan"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] bg-white px-5 text-sm font-semibold text-[#181615] transition-colors hover:bg-[#F0DFD3]"
              >
                Masuk Portofolio Nikahan
              </Link>
              <Link
                href="/pricing?category=nikahan"
                className="inline-flex min-h-[46px] items-center justify-center rounded-[3px] border border-white/75 bg-[#14110F]/60 px-4 text-sm font-medium text-white transition-colors hover:border-white hover:bg-[#14110F]/85"
              >
                Cek Tanggal Akad
              </Link>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}

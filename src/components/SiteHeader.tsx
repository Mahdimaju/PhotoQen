"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon, LockIcon, MenuIcon } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";
import { STUDIO_CONFIG } from "@/lib/studio-config";

const NAV_LINKS = [
  { href: "/wisuda", label: "Wisuda" },
  { href: "/nikahan", label: "Nikahan" },
  { href: "/lookbook", label: "Lookbook" },
  { href: "/pricing", label: "Harga & Jadwal" },
  { href: "/about", label: "Tentang" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className="sticky top-0 z-40 border-b border-[var(--border-subtle)] backdrop-blur-md"
      style={{ backgroundColor: "var(--header-bg)" }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-editorial inline-flex min-h-[44px] items-center text-2xl font-semibold tracking-tight text-[var(--ink)] transition-colors hover:text-[var(--accent)]"
        >
          {STUDIO_CONFIG.name}
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-[44px] items-center px-3.5 text-sm font-medium transition-colors ${
                  active
                    ? "border-b-2 border-[var(--accent)] text-[var(--ink)]"
                    : "text-[var(--muted)] hover:text-[var(--ink)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/client"
            className={`hidden min-h-[44px] items-center gap-2 rounded-[2px] border px-3.5 text-sm font-medium transition-colors sm:inline-flex ${
              pathname.startsWith("/client")
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]"
                : "border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            }`}
          >
            <LockIcon className="h-3.5 w-3.5" />
            <span>Galeri Klien</span>
          </Link>

          <ThemeToggle />

          <button
            ref={triggerRef}
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-[var(--border-control)] px-3 text-sm font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] lg:hidden"
          >
            <MenuIcon className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 lg:hidden"
          onClick={() => {
            setMenuOpen(false);
            triggerRef.current?.focus();
          }}
        >
          <div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi seluler"
            onClick={(e) => e.stopPropagation()}
            className="ml-auto flex h-dvh w-full max-w-xs flex-col border-l border-[var(--border-subtle)] bg-[var(--bg)] p-6 text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <span className="font-editorial text-2xl font-semibold">
                {STUDIO_CONFIG.name}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Tutup menu navigasi"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] text-[var(--ink)] hover:border-[var(--accent)]"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Navigasi seluler" className="mt-6 flex flex-col gap-2">
              {NAV_LINKS.map((item) => {
                const active =
                  pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex min-h-[48px] items-center justify-between rounded-[2px] px-3 text-base font-medium transition-colors ${
                      active
                        ? "bg-[var(--surface)] text-[var(--accent)]"
                        : "text-[var(--ink)] hover:bg-[var(--surface)]"
                    }`}
                  >
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="my-3 border-t border-[var(--border-subtle)]" />

              <Link
                href="/client"
                className="flex min-h-[48px] items-center gap-2 rounded-[2px] bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
              >
                <LockIcon className="h-4 w-4" />
                <span>Masuk Galeri Privat Klien</span>
              </Link>

              <Link
                href="/admin"
                className="mt-2 flex min-h-[44px] items-center px-3 text-sm text-[var(--muted)] hover:text-[var(--ink)]"
              >
                Dashboard Studio (Admin)
              </Link>
            </nav>

            <p className="mt-auto text-xs text-[var(--muted)]">
              {STUDIO_CONFIG.city}, {STUDIO_CONFIG.region}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}

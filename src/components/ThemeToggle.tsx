"use client";

import { useEffect, useState } from "react";
import { MoonIcon, SunIcon } from "./Icons";

export function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const attr = document.documentElement.getAttribute("data-theme");
    setTheme(attr === "dark" ? "dark" : "light");
    setMounted(true);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("photoqen-theme", next);
    } catch {
      // Storage may be unavailable in private browsing modes.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={
        mounted && theme === "dark"
          ? "Beralih ke mode terang"
          : "Beralih ke mode gelap"
      }
      aria-pressed={mounted ? theme === "dark" : undefined}
      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[2px] border border-[var(--border-control)] bg-transparent px-2.5 text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98]"
    >
      {mounted && theme === "dark" ? (
        <SunIcon className="h-4 w-4" />
      ) : (
        <MoonIcon className="h-4 w-4" />
      )}
    </button>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Globe, Moon, Sun } from "lucide-react";
import { BrandMark } from "@/components/layout/BrandMark";
import { useI18n } from "@/lib/i18n/useI18n";
import { useTheme } from "@/lib/theme/ThemeProvider";
import { SUPPORTED_LANGUAGES } from "@/lib/translation/languages";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="nav sticky top-0 z-50">
      <div className="nm-container flex w-full items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <BrandMark className="h-8 w-8" />
          <span
            className="text-xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Verba
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          <Link href="/#bento" className="nav-link">
            Features
          </Link>
          <Link href="/#sources" className="nav-link">
            {t("nav.platforms")}
          </Link>
          <Link
            href="/product-thinking"
            aria-current={pathname === "/product-thinking" ? "page" : undefined}
            className="nav-link"
          >
            {t("nav.portfolio")}
          </Link>
          <Link href="/#faq" className="nav-link">
            {t("nav.faq")}
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="btn btn-outline btn-sm !px-2.5"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <label className="btn btn-outline btn-sm hidden cursor-pointer sm:inline-flex">
            <Globe className="h-3.5 w-3.5" />
            <select
              aria-label="Interface language"
              value={locale}
              onChange={(e) => setLocale(e.target.value)}
              className="cursor-pointer appearance-none bg-transparent text-xs font-bold outline-none"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option
                  key={lang.code}
                  value={lang.code}
                  style={{ background: "var(--card)", color: "var(--foreground)" }}
                >
                  {lang.nativeName}
                </option>
              ))}
            </select>
          </label>

          <Link href="/workspace" className="btn btn-primary btn-sm">
            <span>{t("nav.openWorkspace")}</span>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}

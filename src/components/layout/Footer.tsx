"use client";

import Link from "next/link";
import { BrandMark } from "@/components/layout/BrandMark";

export function Footer() {
  return (
    <footer
      className="py-12"
      style={{
        background: "var(--muted)",
        borderTop: "2.5px solid var(--border)",
      }}
    >
      <div className="nm-container flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <BrandMark className="h-8 w-8" />
          <div>
            <p className="font-bold" style={{ fontFamily: "var(--font-display)" }}>
              Verba
            </p>
            <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
              Open-source transcript &amp; meaning-first translation.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm">
          <Link href="/workspace" className="link">
            Workspace
          </Link>
          <Link href="/#sources" className="link">
            Supported Sources
          </Link>
          <Link href="/product-thinking" className="link">
            Product Thinking
          </Link>
          <a href="mailto:hello@verba.example" className="link">
            Contact
          </a>
        </div>
      </div>
    </footer>
  );
}

"use client";

import React from "react";
import { useLanguage } from "@/context/LanguageContext";

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`inline-flex items-center rounded-full border border-border-warm bg-cream/90 p-0.5 shadow-2xs select-none ${
        compact ? "text-[11px]" : "text-xs"
      }`}
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        className={`rounded-full font-semibold tracking-wide transition-colors cursor-pointer ${
          compact ? "px-2 py-0.5" : "px-2.5 py-0.5"
        } ${
          locale === "en"
            ? "bg-sage text-cream shadow-2xs"
            : "text-taupe-readable hover:text-mocha"
        }`}
      >
        EN
      </button>
      <span aria-hidden="true" className="px-0.5 text-border-warm text-[10px]">
        |
      </span>
      <button
        type="button"
        onClick={() => setLocale("vi")}
        aria-pressed={locale === "vi"}
        className={`rounded-full font-semibold tracking-wide transition-colors cursor-pointer ${
          compact ? "px-2 py-0.5" : "px-2.5 py-0.5"
        } ${
          locale === "vi"
            ? "bg-sage text-cream shadow-2xs"
            : "text-taupe-readable hover:text-mocha"
        }`}
      >
        VI
      </button>
    </div>
  );
}

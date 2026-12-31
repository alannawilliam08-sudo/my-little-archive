"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarHeart,
  Download,
  Feather,
  Home,
  Images,
  LogOut,
  Plus,
  RotateCcw,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useArchive } from "@/lib/archive-store";
import { ExportModal } from "@/components/ui/ExportModal";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user, signOut, resetPreviewData } = useArchive();
  const [exportOpen, setExportOpen] = useState(false);

  const navItems = [
    {
      href: "/",
      label: t.nav.home,
      mobileLabel: t.nav.homeMobile,
      sectionTitle: t.nav.homeTitle,
      icon: Home,
      isActive: pathname === "/",
    },
    {
      href: "/journal",
      label: t.nav.journal,
      mobileLabel: t.nav.journalShort,
      sectionTitle: t.journal.title,
      icon: BookOpen,
      isActive: pathname.startsWith("/journal"),
    },
    {
      href: "/memories",
      label: t.nav.memories,
      mobileLabel: t.nav.memoriesShort,
      sectionTitle: t.memories.title,
      icon: Images,
      isActive: pathname.startsWith("/memories"),
    },
    {
      href: "/years",
      label: t.nav.years,
      mobileLabel: t.nav.yearsShort,
      sectionTitle: t.years.title,
      icon: CalendarHeart,
      isActive: pathname.startsWith("/years"),
    },
  ];

  const activeNav = navItems.find((item) => item.isActive) ?? navItems[0];
  const quickNewHref = pathname.startsWith("/memories")
    ? "/memories?new=1"
    : "/journal/new";

  return (
    <div className="min-h-dvh bg-desk text-mocha flex flex-col">
      {/* Mobile Top Sticky Header (56px) */}
      <header className="md:hidden sticky top-0 z-30 h-14 bg-cream/95 backdrop-blur-sm border-b border-border-warm px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Feather className="w-4 h-4 text-sage shrink-0" />
          <span className="font-serif text-lg font-semibold text-mocha truncate">
            {activeNav.sectionTitle}
          </span>
          {user?.isPreview && (
            <span className="rounded-full bg-sage-tint px-2 py-0.5 text-[10px] font-medium text-sage-hover shrink-0">
              {t.app.previewBadge}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setExportOpen(true)}
            aria-label={t.nav.export}
            className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
          <Link
            href={quickNewHref}
            className="inline-flex items-center gap-1 rounded-full bg-sage px-3 py-1.5 text-xs font-medium text-cream hover:bg-sage-hover transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t.nav.newAction.replace(/^\+\s*/, "")}</span>
          </Link>
        </div>
      </header>

      {/* Desktop Centered Notebook Layout */}
      <div className="flex-1 w-full max-w-[1240px] mx-auto md:px-6 md:py-7 flex items-stretch">
        {/* Desktop Bookmark Sidebar (220px) */}
        <aside className="hidden md:flex w-[220px] shrink-0 flex-col justify-between md:sticky md:top-6 md:h-[calc(100dvh-3rem)] py-4 pr-0 select-none">
          <div className="min-h-0 overflow-y-auto overflow-x-hidden pr-0">
            {/* Brand Header */}
            <Link href="/" className="block px-3 mb-5 group">
              <div className="flex items-center gap-2 text-sage">
                <Feather className="w-4 h-4 transition-transform group-hover:-rotate-6" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-taupe-readable">
                  Est. 2026
                </span>
              </div>
              <p className="font-serif text-[19px] font-semibold tracking-tight text-mocha mt-1 leading-tight">
                {t.app.name}
              </p>
              <p className="text-[11px] text-taupe-readable mt-1 leading-snug">
                {t.app.tagline}
              </p>
            </Link>

            {/* Bookmark Tabs */}
            <nav aria-label="Primary navigation" className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={item.isActive ? "page" : undefined}
                    className={`relative flex items-center gap-2.5 px-3.5 py-2.5 text-[13px] leading-snug transition-all rounded-l-xl ${
                      item.isActive
                        ? "bg-cream text-mocha font-semibold shadow-[-4px_4px_12px_-6px_rgba(74,63,53,0.14)] border-y border-l border-border-warm -mr-px z-10"
                        : "text-taupe-readable hover:text-mocha hover:bg-cream/55 mr-2 rounded-r-lg"
                    }`}
                  >
                    {item.isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-sage"
                      />
                    )}
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        item.isActive ? "text-sage" : "text-taupe"
                      }`}
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Preview Mode Callout */}
            {user?.isPreview && (
              <div className="mt-5 mr-3 rounded-xl bg-sage-tint/80 border border-sage/25 p-2.5">
                <p className="text-[10px] font-semibold text-sage-hover uppercase tracking-wider">
                  {t.app.previewBadge}
                </p>
                <p className="text-[11px] text-taupe-readable mt-1 leading-snug">
                  {t.app.previewNotice}
                </p>
                <button
                  type="button"
                  onClick={resetPreviewData}
                  className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-mocha hover:text-sage-hover transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  {t.app.resetDemo}
                </button>
              </div>
            )}
          </div>

          {/* Bottom Utility Controls */}
          <div className="pr-3 pt-4 space-y-1.5 border-t border-border-warm/70 mr-3 shrink-0">
            {/* Language Switcher Pill (EN | VI) */}
            <div className="flex items-center justify-between px-2 py-1">
              <span className="text-[11px] text-taupe-readable">
                {t.nav.language}
              </span>
              <LanguageSwitcher compact />
            </div>

            <button
              type="button"
              onClick={() => setExportOpen(true)}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-mocha bg-cream/75 border border-border-warm hover:bg-cream transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-sage" />
              {t.nav.export}
            </button>

            <button
              type="button"
              onClick={signOut}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-taupe-readable hover:text-mocha hover:bg-cream/55 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              {user?.isPreview ? t.nav.exitPreview : t.nav.logout}
            </button>
          </div>
        </aside>

        {/* Main Cream Paper Notebook Canvas */}
        <main className="flex-1 min-w-0 bg-cream md:rounded-2xl md:shadow-notebook pb-24 md:pb-12">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="px-4 py-6 sm:px-7 md:px-10 md:py-9"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Fixed Navigation Bar (64px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-cream/95 backdrop-blur-md border-t border-border-warm px-2 flex items-center justify-around"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-w-[64px] py-1.5 rounded-xl transition-colors ${
                item.isActive
                  ? "text-sage-hover font-semibold"
                  : "text-taupe-readable"
              }`}
            >
              <div
                className={`p-1 rounded-full transition-colors ${
                  item.isActive ? "bg-sage-tint" : ""
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] leading-none">
                {item.mobileLabel}
              </span>
            </Link>
          );
        })}
      </nav>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}

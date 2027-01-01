"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  BookOpen,
  CalendarHeart,
  Compass,
  Download,
  Feather,
  Home,
  Images,
  LogOut,
  Mail,
  Plus,
  RotateCcw,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useArchive } from "@/lib/archive-store";
import { ExportModal } from "@/components/ui/ExportModal";
import { LanguageSwitcher } from "@/components/ui/LanguageSwitcher";
import { ModalDialog } from "@/components/ui/ModalDialog";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { user, signOut, resetPreviewData } = useArchive();
  const [exportOpen, setExportOpen] = useState(false);
  const [moreDrawerOpen, setMoreDrawerOpen] = useState(false);

  const primaryNavItems = [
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

  const selfDiscoveryNavItems = [
    {
      href: "/dream-board",
      label: t.nav.dreamBoard,
      mobileLabel: t.nav.dreamBoardShort,
      sectionTitle: t.dreamBoard.title,
      icon: Sparkles,
      isActive: pathname.startsWith("/dream-board"),
    },
    {
      href: "/letters",
      label: t.nav.letters,
      mobileLabel: t.nav.lettersShort,
      sectionTitle: t.letters.title,
      icon: Mail,
      isActive: pathname.startsWith("/letters"),
    },
    {
      href: "/about",
      label: t.nav.about,
      mobileLabel: t.nav.aboutShort,
      sectionTitle: t.about.title,
      icon: UserRound,
      isActive: pathname.startsWith("/about"),
    },
  ];

  const allNavItems = [...primaryNavItems, ...selfDiscoveryNavItems];
  const activeNav = allNavItems.find((item) => item.isActive) ?? allNavItems[0];
  const isInSelfDiscovery = selfDiscoveryNavItems.some((item) => item.isActive);

  const quickNewHref = pathname.startsWith("/memories")
    ? "/memories?new=1"
    : pathname.startsWith("/dream-board")
      ? "/dream-board?new=1"
      : pathname.startsWith("/letters")
        ? "/letters?new=1"
        : "/journal/new";

  const renderDesktopTab = (item: (typeof allNavItems)[number]) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={item.isActive ? "page" : undefined}
        className={`relative flex items-center gap-2.5 px-3.5 py-2 text-[13px] leading-snug transition-all rounded-l-xl ${
          item.isActive
            ? "bg-cream text-mocha font-semibold shadow-[-4px_4px_12px_-6px_rgba(74,63,53,0.14)] border-y border-l border-border-warm -mr-px z-10"
            : "text-taupe-readable hover:text-mocha hover:bg-cream/55 mr-2 rounded-r-lg"
        }`}
      >
        {item.isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-sage"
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
  };

  return (
    <div className="min-h-dvh bg-desk text-mocha flex flex-col">
      {/* Mobile Top Sticky Header (56px) */}
      <header className="md:hidden sticky top-0 z-30 h-14 bg-cream/95 backdrop-blur-sm border-b border-border-warm px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Feather className="w-4 h-4 text-sage shrink-0" />
          <span className="font-serif text-lg font-semibold text-mocha truncate">
            {activeNav.sectionTitle}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <LanguageSwitcher compact />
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
      <div className="flex-1 w-full max-w-[1260px] mx-auto md:px-6 md:py-7 flex items-stretch">
        {/* Desktop Bookmark Sidebar (220px) */}
        <aside className="hidden md:flex w-[224px] shrink-0 flex-col justify-between md:sticky md:top-6 md:h-[calc(100dvh-3rem)] py-3 pr-0 select-none">
          <div className="min-h-0 overflow-y-auto overflow-x-hidden pr-0">
            {/* Brand Header */}
            <Link href="/" className="block px-3 mb-4 group">
              <div className="flex items-center gap-2 text-sage">
                <Feather className="w-4 h-4 transition-transform group-hover:-rotate-6" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-taupe-readable">
                  Est. 2026
                </span>
              </div>
              <p className="font-serif text-[18px] font-semibold tracking-tight text-mocha mt-0.5 leading-tight">
                {t.app.name}
              </p>
              <p className="text-[11px] text-taupe-readable mt-0.5 leading-snug">
                {t.app.tagline}
              </p>
            </Link>

            {/* Primary Bookmark Tabs (Phase 1) */}
            <nav aria-label="Primary navigation" className="space-y-0.5">
              {primaryNavItems.map(renderDesktopTab)}

              {/* Subtle Divider for Phase 2: Self-Discovery */}
              <div className="pt-3 pb-1 px-3.5 mr-3">
                <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe">
                  {t.nav.selfDiscoveryGroup}
                </span>
              </div>

              {selfDiscoveryNavItems.map(renderDesktopTab)}
            </nav>

            {/* Preview Mode Callout */}
            {user?.isPreview && (
              <div className="mt-4 mr-3 rounded-xl bg-sage-tint/80 border border-sage/25 p-2.5">
                <p className="text-[10px] font-semibold text-sage-hover uppercase tracking-wider">
                  {t.app.previewBadge}
                </p>
                <p className="text-[11px] text-taupe-readable mt-0.5 leading-snug">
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
          <div className="pr-3 pt-3 space-y-1.5 border-t border-border-warm/70 mr-3 shrink-0">
            <div className="flex items-center justify-between px-2 py-0.5">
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
              className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-xl text-xs font-medium text-taupe-readable hover:text-mocha hover:bg-cream/55 transition-colors cursor-pointer"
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

      {/* Mobile Bottom Fixed Navigation Bar (64px) — 4 Primary Tabs + Archive Drawer */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-16 bg-cream/95 backdrop-blur-md border-t border-border-warm px-1 flex items-center justify-around"
      >
        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.isActive ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 min-w-[58px] py-1.5 rounded-xl transition-colors ${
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
              <span className="text-[10.5px] leading-none">
                {item.mobileLabel}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreDrawerOpen(true)}
          aria-expanded={moreDrawerOpen}
          className={`flex flex-col items-center justify-center gap-1 min-w-[58px] py-1.5 rounded-xl transition-colors cursor-pointer ${
            isInSelfDiscovery
              ? "text-sage-hover font-semibold"
              : "text-taupe-readable"
          }`}
        >
          <div
            className={`p-1 rounded-full transition-colors ${
              isInSelfDiscovery ? "bg-sage-tint" : ""
            }`}
          >
            <Compass className="w-5 h-5" />
          </div>
          <span className="text-[10.5px] leading-none">{t.nav.moreShort}</span>
        </button>
      </nav>

      {/* Mobile Self-Discovery & Archive Drawer */}
      <ModalDialog
        open={moreDrawerOpen}
        onClose={() => setMoreDrawerOpen(false)}
        title={t.nav.moreDrawerTitle}
        maxWidthClass="max-w-sm"
      >
        <div className="space-y-4">
          <div className="space-y-1.5">
            {selfDiscoveryNavItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMoreDrawerOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-colors ${
                    item.isActive
                      ? "bg-sage-tint border-sage/35 text-mocha font-semibold"
                      : "bg-polaroid border-border-warm text-mocha hover:bg-desk/70"
                  }`}
                >
                  <Icon className="w-4 h-4 text-sage shrink-0" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-border-warm space-y-2">
            <button
              type="button"
              onClick={() => {
                setMoreDrawerOpen(false);
                setExportOpen(true);
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-border-warm bg-polaroid text-sm font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              <Download className="w-4 h-4 text-sage" />
              {t.nav.export}
            </button>

            <button
              type="button"
              onClick={() => {
                setMoreDrawerOpen(false);
                void signOut();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm font-medium text-taupe-readable hover:text-mocha hover:bg-desk/60 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              {user?.isPreview ? t.nav.exitPreview : t.nav.logout}
            </button>
          </div>
        </div>
      </ModalDialog>

      <ExportModal open={exportOpen} onClose={() => setExportOpen(false)} />
    </div>
  );
}

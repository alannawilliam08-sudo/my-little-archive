"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  PenLine,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";
import { PolaroidCard } from "@/components/memories/PolaroidCard";
import { MemoryFlipModal } from "@/components/memories/MemoryFlipModal";
import { OnThisDayWidget } from "@/components/home/OnThisDayWidget";
import { RandomMemoryCard } from "@/components/home/RandomMemoryCard";
import type { MemoryItem } from "@/types/archive";

function stripMarkdownPreview(text: string): string {
  return text
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/^[-*]\s+/gm, "• ")
    .trim();
}

export function DeskHome() {
  const { journals, memories, years, loading } = useArchive();
  const { t, formatDate, translateTag } = useI18n();
  const [promptIndex, setPromptIndex] = useState(0);
  const [selectedMemory, setSelectedMemory] = useState<MemoryItem | null>(null);

  const prompts = t.home.prompts;
  const activePrompt = prompts[promptIndex % prompts.length];

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return t.home.greetingMorning;
    if (hour < 18) return t.home.greetingAfternoon;
    return t.home.greetingEvening;
  }, [t]);

  const todayFormatted = useMemo(() => {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(now.getDate()).padStart(2, "0")}`;
    return formatDate(iso, "long");
  }, [formatDate]);

  const recentPages = useMemo(() => journals.slice(0, 3), [journals]);

  const featuredMemory = useMemo(() => {
    return memories.find((m) => m.is_featured) ?? memories[0] ?? null;
  }, [memories]);

  const year2026 = useMemo(() => {
    return years.find((y) => y.year === 2026) ?? years[0] ?? null;
  }, [years]);

  const handleShufflePrompt = () => {
    setPromptIndex((prev) => (prev + 1) % prompts.length);
  };

  const targetYear = year2026?.year ?? 2026;
  const threeWords = (year2026?.three_words ?? ["Growth", "Stillness", "Courage"]).filter(
    Boolean
  );

  return (
    <div className="space-y-6">
      {/* Responsive Grid:
          Mobile stacks strictly: Greeting -> Today's Prompt -> My Year Shortcut -> Featured Polaroid -> Recent Pages
          Desktop uses Asymmetric 65% / 35% 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] gap-7 lg:gap-9 lg:items-start">
        {/* BLOCK 1: Greeting + Today's Prompt (Col 1 Row 1 on Desktop, 1st on Mobile) */}
        <div className="space-y-6 lg:col-start-1 lg:row-start-1">
          <header className="space-y-1.5">
            <p
              suppressHydrationWarning
              className="text-xs font-medium uppercase tracking-[0.18em] text-taupe-readable"
            >
              {todayFormatted}
            </p>
            <h1
              suppressHydrationWarning
              className="font-serif text-3xl sm:text-[38px] font-semibold text-mocha tracking-tight leading-tight"
            >
              {greeting}.
            </h1>
            <p className="text-sm text-taupe-readable">{t.home.deskSubtitle}</p>
          </header>

          {/* Today's Prompt Card — Sage Green Tint #EBF0EA */}
          <section
            aria-label={t.home.promptLabel}
            className="relative rounded-2xl bg-sage-tint border border-sage/25 p-6 sm:p-7 shadow-paper overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-hover">
                <Sparkles className="w-3.5 h-3.5" />
                {t.home.promptLabel}
              </span>
              <button
                type="button"
                onClick={handleShufflePrompt}
                className="inline-flex items-center gap-1.5 rounded-full bg-cream/85 border border-sage/25 px-3 py-1 text-xs font-medium text-mocha hover:bg-cream transition-colors cursor-pointer"
              >
                <Shuffle className="w-3.5 h-3.5 text-sage" />
                {t.home.shufflePrompt}
              </button>
            </div>

            <blockquote className="font-serif text-xl sm:text-2xl text-mocha leading-snug mt-4 mb-6">
              “{activePrompt}”
            </blockquote>

            <Link
              href={`/journal/new?prompt=${encodeURIComponent(activePrompt)}`}
              className="inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-cream hover:bg-sage-hover transition-colors shadow-xs"
            >
              <PenLine className="w-4 h-4" />
              {t.home.writeReflection}
            </Link>
          </section>

          {/* Phase 3: On This Day Widget (Ngày này năm xưa) */}
          {!loading && (
            <OnThisDayWidget
              journals={journals}
              memories={memories}
              onSelectMemory={setSelectedMemory}
            />
          )}
        </div>

        {/* BLOCK 2: Right Column on Desktop (My Year 2026 + Featured Polaroid), 2nd on Mobile */}
        <aside className="space-y-7 lg:col-start-2 lg:row-start-1 lg:row-span-2">
          {/* Quick Shortcut Card to My Year 2026 */}
          <Link
            href={`/years?year=${targetYear}`}
            className="group block rounded-2xl border border-border-warm bg-polaroid p-5 shadow-paper hover:border-sage/50 transition-all"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe-readable">
                <CalendarHeart className="w-3.5 h-3.5 text-sage" />
                {t.home.yearShortcutLabel}
              </span>
              <ArrowRight className="w-4 h-4 text-taupe group-hover:text-sage group-hover:translate-x-0.5 transition-all" />
            </div>

            <div className="mt-3 flex items-baseline gap-2.5">
              <span className="font-serif text-4xl font-semibold text-mocha tracking-tight">
                {targetYear}
              </span>
              <span className="font-serif text-base text-taupe-readable">
                {t.home.yearShortcutTitle}
              </span>
            </div>

            {threeWords.length > 0 && (
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {threeWords.map((word) => (
                  <span
                    key={word}
                    className="rounded-full bg-sage-tint px-2.5 py-0.5 text-xs font-medium text-mocha"
                  >
                    {word}
                  </span>
                ))}
              </div>
            )}

            <p className="mt-4 text-xs font-medium text-sage-hover group-hover:underline">
              {t.home.yearShortcutCta} →
            </p>
          </Link>

          {/* Featured Memory Polaroid pinned with washi tape */}
          {featuredMemory && (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe-readable">
                  {t.home.featuredMemoryLabel}
                </span>
                <span className="text-[11px] text-taupe-readable">
                  {t.home.openMemoryHint}
                </span>
              </div>

              <div className="max-w-[310px] mx-auto lg:max-w-none pt-1">
                <PolaroidCard
                  memory={featuredMemory}
                  tiltOverride={1.4}
                  tapeVariant="warm"
                  onClick={() => setSelectedMemory(featuredMemory)}
                />
              </div>
            </div>
          )}

          {/* Phase 3: Random Memory Polaroid Shuffle Card */}
          {!loading && (
            <div className="max-w-[310px] mx-auto lg:max-w-none">
              <RandomMemoryCard
                journals={journals}
                memories={memories}
                onSelectMemory={setSelectedMemory}
              />
            </div>
          )}
        </aside>

        {/* BLOCK 3: Recent Pages (Col 1 Row 2 on Desktop, Last on Mobile) */}
        <section
          aria-labelledby="recent-pages-heading"
          className="space-y-4 lg:col-start-1 lg:row-start-2"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-warm/80">
            <h2
              id="recent-pages-heading"
              className="font-serif text-xl font-semibold text-mocha"
            >
              {t.home.recentPages}
            </h2>
            <Link
              href="/journal"
              className="inline-flex items-center gap-1 text-xs font-medium text-sage-hover hover:underline"
            >
              {t.home.viewAllJournal}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-24 rounded-xl bg-desk/60 animate-pulse"
                />
              ))}
            </div>
          ) : recentPages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-warm bg-polaroid/60 p-7 text-center">
              <p className="text-sm text-taupe-readable">
                {t.home.noRecentEntries}
              </p>
              <Link
                href="/journal/new"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sage-hover hover:underline"
              >
                {t.journal.openFreshPage} →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentPages.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/journal/${entry.id}`}
                  className="group block rounded-xl border border-border-warm/90 bg-polaroid p-4 sm:p-5 hover:border-sage/55 hover:shadow-paper transition-all"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-taupe-readable">
                    <time dateTime={entry.entry_date}>
                      {formatDate(entry.entry_date, "medium")}
                    </time>
                    {entry.is_draft && (
                      <span className="rounded-full bg-desk border border-border-warm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-taupe-readable">
                        {t.journal.draftBadge}
                      </span>
                    )}
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-mocha mt-1.5 group-hover:text-sage-hover transition-colors">
                    {entry.title || t.journal.editor.titlePlaceholder}
                  </h3>

                  <p className="text-sm text-taupe-readable mt-1.5 line-clamp-2 leading-relaxed">
                    {stripMarkdownPreview(entry.content)}
                  </p>

                  {entry.tags.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-desk/80 px-2.5 py-0.5 text-[11px] font-medium text-taupe-readable"
                        >
                          {translateTag(tag)}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Interactive 3D Memory Flip Modal */}
      <MemoryFlipModal
        memory={selectedMemory}
        open={Boolean(selectedMemory)}
        onClose={() => setSelectedMemory(null)}
      />
    </div>
  );
}

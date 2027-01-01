"use client";

import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Disc3,
  Feather,
  Images,
  MapPin,
  Quote,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import type { YearEntry } from "@/types/archive";

function cleanExcerpt(text: string): string {
  const cleaned = text
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .trim();
  if (cleaned.length <= 280) return cleaned;
  return `${cleaned.slice(0, 278).trim()}…`;
}

export function YearInReviewModal({
  open,
  yearEntry,
  onClose,
}: {
  open: boolean;
  yearEntry: YearEntry;
  onClose: () => void;
}) {
  const { journals, memories, yearSongs } = useArchive();
  const { t, translateTag } = useLanguage();
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (open) setStep(0);
  }, [open, yearEntry.year]);

  const yearStr = String(yearEntry.year);

  const stats = useMemo(() => {
    const yearJournals = journals.filter((j) =>
      j.entry_date.startsWith(yearStr)
    );
    const yearMemories = memories.filter((m) =>
      m.memory_date.startsWith(yearStr)
    );
    const songs = yearSongs.filter((s) => s.year === yearEntry.year);

    // Top recurring tags
    const tagCounts = new Map<string, number>();
    for (const j of yearJournals) {
      for (const tg of j.tags) {
        tagCounts.set(tg, (tagCounts.get(tg) ?? 0) + 1);
      }
    }
    const topTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    // Most visited places from Memories
    const placeCounts = new Map<string, number>();
    for (const m of yearMemories) {
      if (m.location_name) {
        placeCounts.set(
          m.location_name,
          (placeCounts.get(m.location_name) ?? 0) + 1
        );
      }
    }
    const topPlaces = Array.from(placeCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Longest journal entry highlight
    const longestJournal = [...yearJournals].sort(
      (a, b) => b.content.length - a.content.length
    )[0];

    // Collage photos: curated memories + direct photos + fallback from that year's memories
    const photoUrls: Array<{ id: string; url: string; caption: string }> = [];
    const seen = new Set<string>();

    for (const memId of yearEntry.curated_memory_ids) {
      const m = memories.find((item) => item.id === memId);
      const url = m?.photos[0]?.url;
      if (m && url && !seen.has(url)) {
        seen.add(url);
        photoUrls.push({ id: m.id, url, caption: m.caption });
      }
    }
    for (const dp of yearEntry.direct_photos) {
      if (dp.url && !seen.has(dp.url)) {
        seen.add(dp.url);
        photoUrls.push({
          id: dp.id,
          url: dp.url,
          caption: dp.caption || yearStr,
        });
      }
    }
    for (const m of yearMemories) {
      const url = m.photos[0]?.url;
      if (url && !seen.has(url) && photoUrls.length < 6) {
        seen.add(url);
        photoUrls.push({ id: m.id, url, caption: m.caption });
      }
    }

    return {
      journalsCount: yearJournals.length,
      memoriesCount: yearMemories.length,
      songs,
      topTags,
      topPlaces,
      longestJournal,
      photos: photoUrls.slice(0, 6),
    };
  }, [journals, memories, yearSongs, yearEntry, yearStr]);

  const threeWords = yearEntry.three_words.filter(Boolean);
  const totalSteps = 4;

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      hideHeader
      ariaLabel={t.years.review.modalTitle.replace("{year}", yearStr)}
      maxWidthClass="max-w-2xl"
    >
      <div className="rounded-2xl border border-mocha/30 bg-polaroid p-2 shadow-notebook">
        <div className="rounded-xl border border-border-warm bg-cream overflow-hidden flex flex-col max-h-[calc(100dvh-3.5rem)]">
          {/* Booklet Header */}
          <div className="px-6 py-4 border-b border-border-warm/80 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sage-hover">
              <Feather className="w-4 h-4 text-sage" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
                {t.years.review.modalTitle.replace("{year}", yearStr)}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[11px] text-taupe-readable">
                {t.years.review.chapterProgress
                  .replace("{current}", String(step + 1))
                  .replace("{total}", String(totalSteps))}
              </span>
              <button
                type="button"
                onClick={onClose}
                aria-label={t.years.review.done}
                className="p-1.5 rounded-full text-taupe-readable hover:text-mocha hover:bg-desk cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Animated Story Pages */}
          <div className="p-6 sm:p-8 overflow-y-auto min-h-[380px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {step === 0 && (
                <motion.div
                  key="review-step-0"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24 }}
                  className="text-center space-y-6"
                >
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-hover">
                      <Sparkles className="w-3.5 h-3.5" />
                      MY LITTLE ARCHIVE
                    </span>
                    <h1 className="font-serif text-7xl sm:text-8xl font-semibold text-mocha tracking-tight mt-3 leading-none">
                      {yearEntry.year}
                    </h1>
                    <p className="text-sm text-taupe-readable mt-3 max-w-md mx-auto leading-relaxed">
                      {t.years.review.coverSubtitle.replace("{year}", yearStr)}
                    </p>
                  </div>

                  {threeWords.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {threeWords.map((word) => (
                        <span
                          key={word}
                          className="rounded-full border border-sage/35 bg-sage-tint/80 px-4 py-1.5 font-serif text-base font-medium text-mocha"
                        >
                          {word}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Warm Milestones (No streaks, no scores) */}
                  <div className="grid grid-cols-3 gap-3 pt-2 max-w-lg mx-auto">
                    <div className="rounded-xl border border-border-warm bg-polaroid p-4">
                      <BookOpen className="w-4 h-4 text-sage mx-auto mb-1.5" />
                      <p className="font-serif text-3xl font-semibold text-mocha">
                        {stats.journalsCount}
                      </p>
                      <p className="text-[11px] text-taupe-readable mt-1 leading-snug">
                        {t.years.review.pagesKept}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border-warm bg-polaroid p-4">
                      <Images className="w-4 h-4 text-sage mx-auto mb-1.5" />
                      <p className="font-serif text-3xl font-semibold text-mocha">
                        {stats.memoriesCount}
                      </p>
                      <p className="text-[11px] text-taupe-readable mt-1 leading-snug">
                        {t.years.review.memoriesKept}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border-warm bg-polaroid p-4">
                      <Disc3 className="w-4 h-4 text-sage mx-auto mb-1.5" />
                      <p className="font-serif text-3xl font-semibold text-mocha">
                        {stats.songs.length}
                      </p>
                      <p className="text-[11px] text-taupe-readable mt-1 leading-snug">
                        {t.years.review.songsKept}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 1 && (
                <motion.div
                  key="review-step-1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-6"
                >
                  <h2 className="font-serif text-2xl font-semibold text-mocha text-center">
                    {t.years.review.themesHeading}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-border-warm bg-polaroid p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-hover">
                        <Tag className="w-3.5 h-3.5" />
                        <span>{t.years.review.topTagsLabel}</span>
                      </div>
                      {stats.topTags.length === 0 ? (
                        <p className="text-xs text-taupe-readable">
                          {t.years.review.noTags}
                        </p>
                      ) : (
                        <div className="flex flex-wrap gap-2">
                          {stats.topTags.map(([tag, count]) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-xs font-medium text-mocha"
                            >
                              <span>{translateTag(tag)}</span>
                              <span className="text-[10px] text-sage-hover font-semibold">
                                ×{count}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="rounded-2xl border border-border-warm bg-polaroid p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-hover">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{t.years.review.topPlacesLabel}</span>
                      </div>
                      {stats.topPlaces.length === 0 ? (
                        <p className="text-xs text-taupe-readable">
                          {t.years.review.noPlaces}
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {stats.topPlaces.map(([place]) => (
                            <li
                              key={place}
                              className="flex items-center gap-2 text-sm text-mocha"
                            >
                              <MapPin className="w-3.5 h-3.5 text-sage shrink-0" />
                              <span>{place}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="review-step-2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-6"
                >
                  <div className="rounded-2xl border border-sage/30 bg-sage-tint/70 p-6 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-hover">
                      <Quote className="w-4 h-4" />
                      <span>{t.years.review.excerptHeading}</span>
                    </div>
                    {stats.longestJournal ? (
                      <>
                        <blockquote className="font-serif text-lg text-mocha leading-relaxed italic">
                          “{cleanExcerpt(stats.longestJournal.content)}”
                        </blockquote>
                        <p className="text-xs text-taupe-readable">
                          {t.years.review.fromPage.replace(
                            "{title}",
                            stats.longestJournal.title || yearStr
                          )}
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-taupe-readable">
                        {t.years.review.noExcerpt.replace("{year}", yearStr)}
                      </p>
                    )}
                  </div>

                  {stats.songs.length > 0 && (
                    <div className="rounded-2xl border border-border-warm bg-polaroid p-5 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage-hover">
                        <Disc3 className="w-4 h-4" />
                        <span>
                          {t.years.review.soundtrackLabel.replace(
                            "{year}",
                            yearStr
                          )}
                        </span>
                      </div>
                      <ul className="space-y-2">
                        {stats.songs.map((s) => (
                          <li
                            key={s.id}
                            className="flex flex-wrap items-baseline justify-between gap-2 text-sm border-b border-border-warm/60 pb-1.5 last:border-none last:pb-0"
                          >
                            <span className="font-serif font-semibold text-mocha">
                              {s.title}
                            </span>
                            <span className="text-xs text-taupe-readable">
                              {s.artist}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="review-step-3"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.24 }}
                  className="space-y-5 text-center"
                >
                  <h2 className="font-serif text-2xl font-semibold text-mocha">
                    {t.years.review.collageHeading}
                  </h2>

                  {stats.photos.length === 0 ? (
                    <p className="text-sm text-taupe-readable py-8">
                      {t.years.review.noPhotos}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 pt-1">
                      {stats.photos.map((photo, idx) => (
                        <figure
                          key={photo.id}
                          style={{
                            transform: `rotate(${idx % 2 === 0 ? -1.5 : 1.5}deg)`,
                          }}
                          className="bg-polaroid border border-border-warm rounded-xs p-2 pb-3 shadow-paper"
                        >
                          <div className="aspect-square overflow-hidden rounded-[2px] bg-desk">
                            <img
                              src={photo.url}
                              alt={photo.caption}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <figcaption className="font-handwriting text-base text-mocha mt-1.5 truncate">
                            {photo.caption}
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  <p className="font-serif italic text-base text-taupe-readable pt-2">
                    {t.years.review.closingLine.replace("{year}", yearStr)}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Booklet Footer Navigation */}
          <div className="px-6 py-4 border-t border-border-warm/80 bg-cream flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-1 rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-xs font-medium text-mocha hover:bg-desk disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              {t.years.review.prev}
            </button>

            <div className="flex items-center gap-1.5">
              {Array.from({ length: totalSteps }).map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setStep(idx)}
                  aria-label={`Chapter ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === step
                      ? "w-6 bg-sage"
                      : "w-2 bg-border-warm hover:bg-taupe"
                  }`}
                />
              ))}
            </div>

            {step < totalSteps - 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(totalSteps - 1, s + 1))}
                className="inline-flex items-center gap-1 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-cream hover:bg-sage-hover cursor-pointer"
              >
                {t.years.review.next}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl bg-mocha px-4 py-2 text-xs font-semibold text-cream hover:bg-[#3A3129] cursor-pointer"
              >
                {t.years.review.done}
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}

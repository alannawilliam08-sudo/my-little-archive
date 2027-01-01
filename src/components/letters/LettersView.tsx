"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Lock, MailOpen, PenLine } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { EnvelopeCard } from "@/components/letters/EnvelopeCard";
import { LetterReaderModal } from "@/components/letters/LetterReaderModal";
import { WriteLetterModal } from "@/components/letters/WriteLetterModal";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { isLetterLocked, type LetterItem } from "@/types/archive";

export function LettersView({
  initialOpenNew = false,
}: {
  initialOpenNew?: boolean;
}) {
  const { letters, markLetterOpened, deleteLetter, loading } = useArchive();
  const { t } = useLanguage();

  const [filter, setFilter] = useState<"all" | "sealed" | "unlocked">("all");
  const [writeOpen, setWriteOpen] = useState(false);
  const [readingLetter, setReadingLetter] = useState<LetterItem | null>(null);
  const [deletingLetter, setDeletingLetter] = useState<LetterItem | null>(null);

  useEffect(() => {
    if (initialOpenNew) {
      setWriteOpen(true);
    }
  }, [initialOpenNew]);

  const filtered = useMemo(() => {
    return letters.filter((letter) => {
      const locked = isLetterLocked(letter);
      if (filter === "sealed") return locked;
      if (filter === "unlocked") return !locked;
      return true;
    });
  }, [letters, filter]);

  const handleOpenLetter = async (letter: LetterItem) => {
    if (isLetterLocked(letter)) return;
    setReadingLetter(letter);
    if (!letter.is_opened) {
      await markLetterOpened(letter.id);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingLetter) return;
    await deleteLetter(deletingLetter.id);
    setDeletingLetter(null);
  };

  const sealedCount = letters.filter((l) => isLetterLocked(l)).length;
  const unlockedCount = letters.length - sealedCount;

  return (
    <div className="space-y-7">
      {/* Header */}
      <header className="space-y-4 pb-5 border-b border-border-warm/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
              05.
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
              {t.letters.title}
            </h1>
            <p className="text-sm text-taupe-readable mt-1">
              {t.letters.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setWriteOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-cream hover:bg-sage-hover transition-colors shadow-xs shrink-0 cursor-pointer"
          >
            <PenLine className="w-4 h-4" />
            {t.letters.writeLetter}
          </button>
        </div>

        {/* Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter letters"
          className="flex flex-wrap items-center gap-2"
        >
          {(
            [
              { key: "all", label: t.letters.filters.all, count: letters.length },
              {
                key: "sealed",
                label: t.letters.filters.sealed,
                count: sealedCount,
                icon: Lock,
              },
              {
                key: "unlocked",
                label: t.letters.filters.unlocked,
                count: unlockedCount,
                icon: MailOpen,
              },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-mocha text-cream"
                    : "bg-desk/85 border border-border-warm text-taupe-readable hover:text-mocha"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-cream/20 text-cream" : "bg-cream text-taupe-readable"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Envelopes Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-60 rounded-2xl bg-desk/60 animate-pulse" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/70 p-12 text-center">
          <h2 className="font-serif text-xl font-semibold text-mocha">
            {t.letters.emptyTitle}
          </h2>
          <p className="text-sm text-taupe-readable mt-1.5 max-w-md mx-auto">
            {t.letters.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={() => setWriteOpen(true)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-cream hover:bg-sage-hover cursor-pointer"
          >
            <PenLine className="w-4 h-4" />
            {t.letters.writeLetter}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          {filtered.map((letter) => (
            <EnvelopeCard
              key={letter.id}
              letter={letter}
              onOpen={handleOpenLetter}
              onDelete={setDeletingLetter}
            />
          ))}
        </div>
      )}

      {/* Smooth Envelope-Opening Stationery Reader */}
      <LetterReaderModal
        letter={readingLetter}
        open={Boolean(readingLetter)}
        onClose={() => setReadingLetter(null)}
      />

      {/* Compose Time-Capsule Letter */}
      <WriteLetterModal
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
      />

      {/* Delete Letter Confirmation */}
      <ModalDialog
        open={Boolean(deletingLetter)}
        onClose={() => setDeletingLetter(null)}
        title={t.letters.deleteConfirmTitle}
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-taupe-readable leading-relaxed">
          {t.letters.deleteConfirmDesc}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => setDeletingLetter(null)}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
          >
            {t.letters.modal.cancel}
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="rounded-xl bg-[#A45342] px-4 py-2 text-xs font-medium text-cream hover:bg-[#8E4333] cursor-pointer"
          >
            {t.letters.deleteLetter}
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

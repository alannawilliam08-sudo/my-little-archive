"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Image as ImageIcon, Shuffle } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { JournalEntry, MemoryItem } from "@/types/archive";

type RandomEntry =
  | { kind: "memory"; memory: MemoryItem }
  | { kind: "journal"; journal: JournalEntry };

function stripText(raw: string): string {
  return raw
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .trim();
}

export function RandomMemoryCard({
  journals,
  memories,
  onSelectMemory,
}: {
  journals: JournalEntry[];
  memories: MemoryItem[];
  onSelectMemory: (memory: MemoryItem) => void;
}) {
  const { t, formatDate } = useLanguage();

  const pool = useMemo<RandomEntry[]>(() => {
    const items: RandomEntry[] = [];
    for (const m of memories) items.push({ kind: "memory", memory: m });
    for (const j of journals) items.push({ kind: "journal", journal: j });
    return items;
  }, [journals, memories]);

  // Start deterministically on a non-featured entry to avoid SSR hydration mismatch
  const [cursor, setCursor] = useState(1);
  const [dealTick, setDealTick] = useState(0);

  if (pool.length === 0) return null;

  const current = pool[cursor % pool.length];

  const handleShuffle = () => {
    if (pool.length <= 1) return;
    let next = Math.floor(Math.random() * pool.length);
    if (next === cursor % pool.length) {
      next = (next + 1) % pool.length;
    }
    setCursor(next);
    setDealTick((n) => n + 1);
  };

  const cardKey =
    current.kind === "memory"
      ? `m-${current.memory.id}-${dealTick}`
      : `j-${current.journal.id}-${dealTick}`;

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2 px-1">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe-readable">
          {t.home.randomMemory.title}
        </span>
        <button
          type="button"
          onClick={handleShuffle}
          className="inline-flex items-center gap-1.5 rounded-full bg-cream border border-border-warm px-3 py-1 text-[11px] font-semibold text-mocha hover:bg-sage-tint transition-colors cursor-pointer"
        >
          <Shuffle className="w-3 h-3 text-sage" />
          {t.home.randomMemory.shuffle}
        </button>
      </div>

      <div className="relative pt-2">
        <div
          aria-hidden="true"
          className="washi-tape top-0 left-1/2 -translate-x-1/2 -rotate-2 z-10"
        />

        <AnimatePresence mode="wait">
          <motion.div
            key={cardKey}
            initial={{ opacity: 0, y: 12, rotate: -2.2, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, rotate: -0.8, scale: 1 }}
            exit={{ opacity: 0, y: -10, rotate: 2, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="bg-polaroid border border-border-warm/90 rounded-[4px] shadow-polaroid p-3.5 pb-4"
          >
            {current.kind === "memory" ? (
              <button
                type="button"
                onClick={() => onSelectMemory(current.memory)}
                className="w-full text-left group cursor-pointer"
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-desk">
                  <img
                    src={
                      current.memory.photos[0]?.url ||
                      "/demo-memories/dalat-morning.svg"
                    }
                    alt={current.memory.caption}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="mt-3 px-0.5">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-sage-hover">
                    <ImageIcon className="w-3 h-3" />
                    {t.home.randomMemory.memoryBadge}
                  </span>
                  <p className="font-handwriting text-xl text-mocha mt-0.5 leading-snug line-clamp-2">
                    {current.memory.caption}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between text-[11px] text-taupe-readable">
                    <span>{formatDate(current.memory.memory_date, "short")}</span>
                    <span className="font-medium text-sage-hover group-hover:underline">
                      {t.home.randomMemory.openMemory} →
                    </span>
                  </div>
                </div>
              </button>
            ) : (
              <Link
                href={`/journal/${current.journal.id}`}
                className="block group"
              >
                <div className="rounded-[3px] bg-cream border border-border-warm/80 p-4 space-y-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-sage-hover">
                    <BookOpen className="w-3 h-3" />
                    {t.home.randomMemory.journalBadge}
                  </span>
                  <h3 className="font-serif text-lg font-semibold text-mocha leading-snug group-hover:text-sage-hover transition-colors line-clamp-2">
                    {current.journal.title || t.journal.editor.titlePlaceholder}
                  </h3>
                  <p className="text-xs text-taupe-readable leading-relaxed line-clamp-3">
                    {stripText(current.journal.content)}
                  </p>
                </div>
                <div className="mt-2.5 px-0.5 flex items-center justify-between text-[11px] text-taupe-readable">
                  <span>{formatDate(current.journal.entry_date, "short")}</span>
                  <span className="font-medium text-sage-hover group-hover:underline">
                    {t.home.randomMemory.openJournal} →
                  </span>
                </div>
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

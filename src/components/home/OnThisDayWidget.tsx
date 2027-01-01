"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { BookOpen, Clock, Image as ImageIcon, PenLine } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import type { JournalEntry, MemoryItem } from "@/types/archive";

type OnThisDayEntry =
  | {
      kind: "journal";
      id: string;
      year: number;
      yearsAgo: number;
      date: string;
      title: string;
      snippet: string;
      thumbnail: string | null;
      journal: JournalEntry;
    }
  | {
      kind: "memory";
      id: string;
      year: number;
      yearsAgo: number;
      date: string;
      title: string;
      snippet: string;
      thumbnail: string | null;
      memory: MemoryItem;
    };

function cleanSnippet(text: string): string {
  return text
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .trim();
}

export function OnThisDayWidget({
  journals,
  memories,
  onSelectMemory,
}: {
  journals: JournalEntry[];
  memories: MemoryItem[];
  onSelectMemory: (memory: MemoryItem) => void;
}) {
  const { t, formatDate } = useLanguage();

  const grouped = useMemo(() => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const mmdd = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")}`;

    const matches: OnThisDayEntry[] = [];

    for (const j of journals) {
      if (j.entry_date.slice(5, 10) !== mmdd) continue;
      const year = Number(j.entry_date.slice(0, 4));
      if (!year || year >= currentYear) continue;
      const imageAttachment = j.media.find((m) => m.type === "image");
      matches.push({
        kind: "journal",
        id: j.id,
        year,
        yearsAgo: currentYear - year,
        date: j.entry_date,
        title: j.title || t.journal.editor.titlePlaceholder,
        snippet: cleanSnippet(j.content),
        thumbnail: imageAttachment?.url ?? null,
        journal: j,
      });
    }

    for (const m of memories) {
      if (m.memory_date.slice(5, 10) !== mmdd) continue;
      const year = Number(m.memory_date.slice(0, 4));
      if (!year || year >= currentYear) continue;
      matches.push({
        kind: "memory",
        id: m.id,
        year,
        yearsAgo: currentYear - year,
        date: m.memory_date,
        title: m.caption || "Untitled moment",
        snippet: m.story,
        thumbnail: m.photos[0]?.url ?? null,
        memory: m,
      });
    }

    matches.sort((a, b) => a.yearsAgo - b.yearsAgo);

    const byYearsAgo = new Map<number, OnThisDayEntry[]>();
    for (const item of matches) {
      if (!byYearsAgo.has(item.yearsAgo)) {
        byYearsAgo.set(item.yearsAgo, []);
      }
      byYearsAgo.get(item.yearsAgo)!.push(item);
    }

    return Array.from(byYearsAgo.entries()).map(([yearsAgo, items]) => ({
      yearsAgo,
      label:
        yearsAgo === 1
          ? t.home.onThisDay.yearAgoSingular
          : t.home.onThisDay.yearsAgoPlural.replace("{n}", String(yearsAgo)),
      items,
    }));
  }, [journals, memories, t]);

  return (
    <section
      aria-labelledby="on-this-day-heading"
      className="rounded-2xl border border-border-warm bg-desk/50 p-5 sm:p-6 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sage-hover">
            <Clock className="w-3.5 h-3.5" />
            {t.home.onThisDay.title}
          </span>
          <h2
            id="on-this-day-heading"
            className="font-serif text-xl font-semibold text-mocha mt-1"
          >
            {t.home.onThisDay.subtitle}
          </h2>
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-warm bg-polaroid/75 p-5 space-y-2.5">
          <p className="font-serif text-base font-semibold text-mocha">
            {t.home.onThisDay.emptyTitle}
          </p>
          <p className="text-xs text-taupe-readable leading-relaxed">
            {t.home.onThisDay.emptyDesc}
          </p>
          <Link
            href="/journal/new"
            className="inline-flex items-center gap-1.5 pt-1 text-xs font-semibold text-sage-hover hover:underline"
          >
            <PenLine className="w-3.5 h-3.5" />
            {t.home.onThisDay.plantCta} →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {grouped.map((group) => (
            <div key={group.yearsAgo} className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <span className="rounded-full bg-sage-tint border border-sage/25 px-3 py-0.5 text-[11px] font-semibold text-sage-hover">
                  {group.label}
                </span>
                <div className="h-px flex-1 bg-border-warm/80" />
              </div>

              <div className="grid grid-cols-1 gap-2.5">
                {group.items.map((item) => {
                  const cardInner = (
                    <div className="flex items-start gap-3.5">
                      {item.thumbnail && (
                        <div className="w-16 h-16 rounded-lg overflow-hidden border border-border-warm bg-desk shrink-0">
                          <img
                            src={item.thumbnail}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] text-taupe-readable">
                          <span className="inline-flex items-center gap-1 font-medium text-sage-hover">
                            {item.kind === "journal" ? (
                              <BookOpen className="w-3 h-3" />
                            ) : (
                              <ImageIcon className="w-3 h-3" />
                            )}
                            {item.kind === "journal"
                              ? t.home.onThisDay.journalBadge
                              : t.home.onThisDay.memoryBadge}
                          </span>
                          <span>·</span>
                          <time dateTime={item.date}>
                            {formatDate(item.date, "short")}
                          </time>
                        </div>
                        <h3 className="font-serif text-base font-semibold text-mocha mt-0.5 group-hover:text-sage-hover transition-colors line-clamp-1">
                          {item.title}
                        </h3>
                        <p className="text-xs text-taupe-readable mt-1 line-clamp-2 leading-relaxed">
                          {item.snippet}
                        </p>
                      </div>
                    </div>
                  );

                  if (item.kind === "journal") {
                    return (
                      <Link
                        key={`otd-j-${item.id}`}
                        href={`/journal/${item.id}`}
                        className="group block rounded-xl border border-border-warm bg-polaroid p-3.5 hover:border-sage/55 hover:shadow-paper transition-all"
                      >
                        {cardInner}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={`otd-m-${item.id}`}
                      type="button"
                      onClick={() => onSelectMemory(item.memory)}
                      className="group w-full text-left rounded-xl border border-border-warm bg-polaroid p-3.5 hover:border-sage/55 hover:shadow-paper transition-all cursor-pointer"
                    >
                      {cardInner}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

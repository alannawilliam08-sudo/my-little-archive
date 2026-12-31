"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Image as ImageIcon, PenLine, Search, X } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";
import { DEFAULT_JOURNAL_TAGS, type JournalEntry } from "@/types/archive";

function snippetText(content: string): string {
  return content
    .replace(/^#+\s+/gm, "")
    .replace(/^>\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/^[-*]\s+/gm, "• ")
    .trim();
}

export function JournalFeed() {
  const { journals, loading } = useArchive();
  const { t, formatDate, formatMonthYear, translateTag } = useI18n();
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("All");

  // Combine default tags with any custom tags found in user's entries
  const allTags = useMemo(() => {
    const custom = new Set<string>();
    for (const entry of journals) {
      for (const tag of entry.tags) {
        if (
          !(DEFAULT_JOURNAL_TAGS as readonly string[]).includes(tag) &&
          tag !== "All"
        ) {
          custom.add(tag);
        }
      }
    }
    return ["All", ...DEFAULT_JOURNAL_TAGS, ...Array.from(custom)];
  }, [journals]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return journals
      .filter((entry) => {
        if (selectedTag !== "All" && !entry.tags.includes(selectedTag)) {
          return false;
        }
        if (!q) return true;
        return (
          entry.title.toLowerCase().includes(q) ||
          entry.content.toLowerCase().includes(q) ||
          (entry.prompt ?? "").toLowerCase().includes(q) ||
          entry.tags.some((tg) => tg.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.entry_date.localeCompare(a.entry_date));
  }, [journals, search, selectedTag]);

  // Group chronologically by Month & Year
  const grouped = useMemo(() => {
    const groups: { key: string; label: string; entries: JournalEntry[] }[] =
      [];
    const map = new Map<string, JournalEntry[]>();

    for (const entry of filtered) {
      const monthKey = entry.entry_date.slice(0, 7); // YYYY-MM
      if (!map.has(monthKey)) {
        map.set(monthKey, []);
      }
      map.get(monthKey)!.push(entry);
    }

    for (const [key, entries] of map.entries()) {
      groups.push({
        key,
        label: formatMonthYear(`${key}-01`),
        entries,
      });
    }
    return groups;
  }, [filtered, formatMonthYear]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border-warm/80">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
            01.
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
            {t.journal.title}
          </h1>
          <p className="text-sm text-taupe-readable mt-1">
            {t.journal.subtitle}
          </p>
        </div>

        <Link
          href="/journal/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-cream hover:bg-sage-hover transition-colors shadow-xs shrink-0"
        >
          <PenLine className="w-4 h-4" />
          {t.journal.newEntry}
        </Link>
      </header>

      {/* Search & Horizontal Scrollable Tag Filter Pills */}
      <div className="space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.journal.searchPlaceholder}
            aria-label={t.journal.searchPlaceholder}
            className="w-full rounded-xl border border-border-warm bg-polaroid pl-10 pr-9 py-2.5 text-sm text-mocha placeholder:text-taupe/75 focus:border-sage focus:outline-none"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-taupe-readable hover:text-mocha cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filter by tag"
          className="flex items-center gap-2 overflow-x-auto pb-1.5 -mx-1 px-1"
        >
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedTag(tag)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-sage text-cream shadow-xs"
                    : "bg-desk/80 border border-border-warm/80 text-taupe-readable hover:text-mocha hover:bg-desk"
                }`}
              >
                {tag === "All" ? t.journal.allTags : translateTag(tag)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Grouped Archive */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-28 rounded-xl bg-desk/60 animate-pulse" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/70 p-10 text-center">
          <h2 className="font-serif text-xl font-semibold text-mocha">
            {t.journal.emptyTitle}
          </h2>
          <p className="text-sm text-taupe-readable mt-1.5 max-w-md mx-auto">
            {t.journal.emptySubtitle}
          </p>
          <Link
            href="/journal/new"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-cream hover:bg-sage-hover transition-colors"
          >
            <PenLine className="w-4 h-4" />
            {t.journal.openFreshPage}
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {grouped.map((group) => (
            <section key={group.key} className="space-y-3.5">
              <div className="flex items-center gap-3">
                <h2 className="font-serif text-lg font-semibold text-mocha capitalize">
                  {group.label}
                </h2>
                <div className="h-px flex-1 bg-border-warm/70" />
              </div>

              <div className="space-y-3">
                {group.entries.map((entry) => (
                  <Link
                    key={entry.id}
                    href={`/journal/${entry.id}`}
                    className="group block rounded-2xl border border-border-warm/90 bg-polaroid p-5 hover:border-sage/55 hover:shadow-paper transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-taupe-readable">
                          <time dateTime={entry.entry_date}>
                            {formatDate(entry.entry_date, "long")}
                          </time>
                          {entry.is_draft && (
                            <span className="rounded-full bg-desk border border-border-warm px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-taupe-readable">
                              {t.journal.draftBadge}
                            </span>
                          )}
                          {entry.media.length > 0 && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-sage-hover">
                              <ImageIcon className="w-3.5 h-3.5" />
                              {entry.media.length}
                            </span>
                          )}
                        </div>

                        <h3 className="font-serif text-xl font-semibold text-mocha mt-1.5 group-hover:text-sage-hover transition-colors">
                          {entry.title || t.journal.editor.titlePlaceholder}
                        </h3>

                        <p className="text-sm text-taupe-readable mt-2 line-clamp-2 leading-relaxed">
                          {snippetText(entry.content)}
                        </p>

                        {entry.tags.length > 0 && (
                          <div className="mt-3.5 flex flex-wrap gap-1.5">
                            {entry.tags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-sage-tint/85 px-2.5 py-0.5 text-[11px] font-medium text-mocha"
                              >
                                {translateTag(tag)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {entry.media[0]?.type === "image" && (
                        <div className="hidden sm:block w-20 h-20 rounded-lg overflow-hidden border border-border-warm bg-desk shrink-0">
                          <img
                            src={entry.media[0].url}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

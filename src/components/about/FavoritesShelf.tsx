"use client";

import React, { useMemo, useState } from "react";
import { BookOpen, Film, Plus, Quote, Trash2 } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { ModalDialog } from "@/components/ui/ModalDialog";
import type { FavoriteCategory } from "@/types/archive";

const CATEGORIES: Array<{
  key: FavoriteCategory;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "book", icon: BookOpen },
  { key: "movie", icon: Film },
  { key: "quote", icon: Quote },
];

export function FavoritesShelf() {
  const { favorites, addFavorite, deleteFavorite } = useArchive();
  const { t } = useLanguage();

  const [activeCategory, setActiveCategory] = useState<FavoriteCategory>("book");
  const [modalOpen, setModalOpen] = useState(false);
  const [formCategory, setFormCategory] = useState<FavoriteCategory>("book");
  const [title, setTitle] = useState("");
  const [creator, setCreator] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const items = useMemo(
    () => favorites.filter((f) => f.category === activeCategory),
    [favorites, activeCategory]
  );

  const openModal = () => {
    setFormCategory(activeCategory);
    setTitle("");
    setCreator("");
    setNote("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await addFavorite({
        category: formCategory,
        title: title.trim(),
        creator: creator.trim() || null,
        note: note.trim() || null,
      });
      setActiveCategory(formCategory);
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="favorites-shelf-heading"
      className="rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-7 shadow-paper space-y-5"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-border-warm/80">
        <div>
          <h2
            id="favorites-shelf-heading"
            className="font-serif text-2xl font-semibold text-mocha"
          >
            {t.about.favorites.title}
          </h2>
          <p className="text-xs text-taupe-readable mt-1">
            {t.about.favorites.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          {t.about.favorites.addItem}
        </button>
      </div>

      {/* Category Shelf Tabs */}
      <div
        role="tablist"
        aria-label={t.about.favorites.title}
        className="flex flex-wrap items-center gap-2"
      >
        {CATEGORIES.map(({ key, icon: Icon }) => {
          const active = activeCategory === key;
          const count = favorites.filter((f) => f.category === key).length;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveCategory(key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-mocha text-cream"
                  : "bg-cream border border-border-warm text-mocha hover:bg-desk"
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${active ? "text-sage-tint" : "text-sage"}`}
              />
              <span>{t.about.favorites.categories[key]}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  active ? "bg-cream/20 text-cream" : "bg-desk text-taupe-readable"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Shelf Items (No star ratings — purely warmth & feeling) */}
      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-warm bg-cream/65 py-9 px-4 text-center">
          <p className="text-sm text-taupe-readable">{t.about.favorites.empty}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item) => (
            <article
              key={item.id}
              className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 ${
                item.category === "quote"
                  ? "bg-sage-tint/65 border-sage/30"
                  : "bg-cream/85 border-border-warm"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {item.category === "quote" ? (
                    <blockquote className="font-serif text-base sm:text-lg italic text-mocha leading-relaxed">
                      {item.title}
                    </blockquote>
                  ) : (
                    <h3 className="font-serif text-lg font-semibold text-mocha leading-snug">
                      {item.title}
                    </h3>
                  )}

                  {item.creator && (
                    <p className="text-xs font-medium text-taupe-readable mt-1">
                      — {item.creator}
                    </p>
                  )}

                  {item.note && (
                    <p className="text-xs text-mocha/85 mt-2.5 leading-relaxed">
                      {item.note}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteFavorite(item.id)}
                  aria-label={t.about.favorites.remove}
                  className="p-1 rounded-lg text-taupe hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Add Favorite Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.about.favorites.modal.title}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <span className="block text-xs font-medium text-taupe-readable mb-1.5">
              {t.about.favorites.modal.categoryLabel}
            </span>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(({ key, icon: Icon }) => {
                const active = formCategory === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFormCategory(key)}
                    className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? "bg-sage-tint border-sage text-mocha"
                        : "bg-polaroid border-border-warm text-taupe-readable hover:text-mocha"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-sage" />
                    <span className="text-center leading-tight">
                      {t.about.favorites.categories[key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="favorite-title"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {formCategory === "book"
                ? t.about.favorites.modal.bookTitleLabel
                : formCategory === "movie"
                  ? t.about.favorites.modal.movieTitleLabel
                  : t.about.favorites.modal.quoteTitleLabel}
            </label>
            {formCategory === "quote" ? (
              <textarea
                id="favorite-title"
                required
                autoFocus
                rows={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 font-serif italic text-base text-mocha focus:border-sage focus:outline-none"
              />
            ) : (
              <input
                id="favorite-title"
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
              />
            )}
          </div>

          <div>
            <label
              htmlFor="favorite-creator"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {formCategory === "book"
                ? t.about.favorites.modal.creatorLabelBook
                : formCategory === "movie"
                  ? t.about.favorites.modal.creatorLabelMovie
                  : t.about.favorites.modal.creatorLabelQuote}
            </label>
            <input
              id="favorite-creator"
              type="text"
              value={creator}
              onChange={(e) => setCreator(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="favorite-note"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.about.favorites.modal.noteLabel}
            </label>
            <textarea
              id="favorite-note"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.about.favorites.modal.notePlaceholder}
              className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.about.favorites.modal.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover disabled:opacity-60 cursor-pointer"
            >
              {t.about.favorites.modal.save}
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}

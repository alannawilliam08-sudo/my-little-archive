"use client";

import React, { useEffect, useState } from "react";
import { Grid2X2, LayoutGrid, MapPin, Plus } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";
import { PolaroidCard } from "@/components/memories/PolaroidCard";
import { MemoryFlipModal } from "@/components/memories/MemoryFlipModal";
import { MemoryFormModal } from "@/components/memories/MemoryFormModal";
import { MemoryMap } from "@/components/memories/MemoryMap";
import { ModalDialog } from "@/components/ui/ModalDialog";
import type { MemoryItem } from "@/types/archive";

export function MemoriesView({ initialOpenNew = false }: { initialOpenNew?: boolean }) {
  const { memories, deleteMemory, loading } = useArchive();
  const { t, formatDate } = useI18n();

  const [view, setView] = useState<"polaroid" | "gallery" | "map">("polaroid");
  const [activeMemory, setActiveMemory] = useState<MemoryItem | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMemory, setEditingMemory] = useState<MemoryItem | null>(null);
  const [deletingMemory, setDeletingMemory] = useState<MemoryItem | null>(null);

  useEffect(() => {
    if (initialOpenNew) {
      setEditingMemory(null);
      setFormOpen(true);
    }
  }, [initialOpenNew]);

  const handleOpenCreate = () => {
    setEditingMemory(null);
    setFormOpen(true);
  };

  const handleEdit = (memory: MemoryItem) => {
    setActiveMemory(null);
    setEditingMemory(memory);
    setFormOpen(true);
  };

  const handleRequestDelete = (memory: MemoryItem) => {
    setActiveMemory(null);
    setDeletingMemory(memory);
  };

  const handleConfirmDelete = async () => {
    if (!deletingMemory) return;
    await deleteMemory(deletingMemory.id);
    setDeletingMemory(null);
  };

  return (
    <div className="space-y-7">
      {/* Header & Toolbar */}
      <header className="flex flex-col gap-4 pb-5 border-b border-border-warm/80">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
              02.
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-mocha tracking-tight mt-0.5">
              {t.memories.title}
            </h1>
            <p className="text-sm text-taupe-readable mt-1">
              {t.memories.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sage px-4 py-2.5 text-sm font-medium text-cream hover:bg-sage-hover transition-colors shadow-xs shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.memories.addMemory}
          </button>
        </div>

        {/* View Switcher Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Memories layout view"
            className="inline-flex items-center rounded-xl border border-border-warm bg-desk/80 p-1 gap-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={view === "polaroid"}
              onClick={() => setView("polaroid")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                view === "polaroid"
                  ? "bg-cream text-mocha shadow-xs"
                  : "text-taupe-readable hover:text-mocha"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5 text-sage" />
              {t.memories.viewPolaroid}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={view === "gallery"}
              onClick={() => setView("gallery")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                view === "gallery"
                  ? "bg-cream text-mocha shadow-xs"
                  : "text-taupe-readable hover:text-mocha"
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5 text-sage" />
              {t.memories.viewGallery}
            </button>

            {/* Active Phase 3 Memory Map View */}
            <button
              type="button"
              role="tab"
              aria-selected={view === "map"}
              onClick={() => setView("map")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                view === "map"
                  ? "bg-cream text-mocha shadow-xs"
                  : "text-taupe-readable hover:text-mocha"
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-sage" />
              <span>{t.memories.viewMap}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      {loading ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="aspect-[4/5] rounded-md bg-desk/60 animate-pulse"
            />
          ))}
        </div>
      ) : memories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border-warm bg-polaroid/70 p-12 text-center">
          <h2 className="font-serif text-xl font-semibold text-mocha">
            {t.memories.emptyTitle}
          </h2>
          <p className="text-sm text-taupe-readable mt-1.5 max-w-md mx-auto">
            {t.memories.emptySubtitle}
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sage px-4 py-2 text-sm font-medium text-cream hover:bg-sage-hover transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.memories.addMemory}
          </button>
        </div>
      ) : view === "map" ? (
        /* Memory Map View (Leaflet dynamically loaded ssr:false) */
        <MemoryMap memories={memories} onSelectMemory={setActiveMemory} />
      ) : view === "polaroid" ? (
        /* Polaroid Grid View: 2 columns on mobile, 3-4 columns on desktop */
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-7 pt-3">
          {memories.map((memory, idx) => (
            <PolaroidCard
              key={memory.id}
              memory={memory}
              tapeVariant={idx % 2 === 0 ? "sage" : "warm"}
              onClick={() => setActiveMemory(memory)}
            />
          ))}
        </div>
      ) : (
        /* Gallery View */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {memories.map((memory) => {
            const cover =
              memory.photos[0]?.url || "/demo-memories/dalat-morning.svg";
            return (
              <button
                key={memory.id}
                type="button"
                onClick={() => setActiveMemory(memory)}
                className="group relative aspect-square rounded-xl overflow-hidden border border-border-warm bg-desk text-left cursor-pointer"
              >
                <img
                  src={cover}
                  alt={memory.caption}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-mocha/75 via-mocha/15 to-transparent opacity-85 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <p className="font-handwriting text-lg text-cream leading-tight line-clamp-2">
                    {memory.caption}
                  </p>
                  <span className="text-[10px] text-cream/85 mt-0.5">
                    {formatDate(memory.memory_date, "short")}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Interactive 3D Memory Flip Modal */}
      <MemoryFlipModal
        memory={activeMemory}
        open={Boolean(activeMemory)}
        onClose={() => setActiveMemory(null)}
        onEdit={handleEdit}
        onDelete={handleRequestDelete}
      />

      {/* Add / Edit Memory Modal */}
      <MemoryFormModal
        open={formOpen}
        initialMemory={editingMemory}
        onClose={() => {
          setFormOpen(false);
          setEditingMemory(null);
        }}
      />

      {/* Delete Memory Confirmation */}
      <ModalDialog
        open={Boolean(deletingMemory)}
        onClose={() => setDeletingMemory(null)}
        title={t.memories.deleteConfirmTitle}
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-taupe-readable leading-relaxed">
          {t.memories.deleteConfirmDesc}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => setDeletingMemory(null)}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
          >
            {t.memories.modal.cancel}
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="rounded-xl bg-[#A45342] px-4 py-2 text-xs font-medium text-cream hover:bg-[#8E4333] transition-colors cursor-pointer"
          >
            {t.memories.deleteMemory}
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

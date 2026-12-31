"use client";

import React, { useEffect, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Pencil,
  RotateCw,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { MemoryItem } from "@/types/archive";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useI18n } from "@/lib/i18n";

export function MemoryFlipModal({
  memory,
  open,
  onClose,
  onEdit,
  onDelete,
}: {
  memory: MemoryItem | null;
  open: boolean;
  onClose: () => void;
  onEdit?: (memory: MemoryItem) => void;
  onDelete?: (memory: MemoryItem) => void;
}) {
  const { t, formatDate } = useI18n();
  const [flipped, setFlipped] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    setFlipped(false);
    setPhotoIdx(0);
  }, [memory?.id, open]);

  if (!memory) {
    return (
      <ModalDialog open={false} onClose={onClose} hideHeader ariaLabel="Memory">
        <div />
      </ModalDialog>
    );
  }

  const photos =
    memory.photos.length > 0
      ? memory.photos
      : [{ id: "fallback", url: "/demo-memories/dalat-morning.svg" }];
  const safeIndex = Math.min(photoIdx, photos.length - 1);
  const currentPhoto = photos[safeIndex];

  const prevPhoto = () =>
    setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
  const nextPhoto = () => setPhotoIdx((i) => (i + 1) % photos.length);

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      hideHeader
      ariaLabel={memory.caption || t.memories.title}
      maxWidthClass="max-w-[500px]"
    >
      <div className="relative py-3 px-1">
        {/* Top Floating Controls */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="inline-flex items-center gap-2 rounded-full bg-cream border border-border-warm px-4 py-2 text-xs font-semibold text-mocha shadow-paper hover:bg-sage-tint transition-colors cursor-pointer"
          >
            <RotateCw
              className={`w-3.5 h-3.5 text-sage transition-transform duration-300 ${
                flipped ? "rotate-180" : ""
              }`}
            />
            {flipped ? t.memories.flipToFront : t.memories.flipCard}
          </button>

          <div className="flex items-center gap-1.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(memory)}
                aria-label={t.memories.editMemory}
                className="p-2 rounded-full bg-cream border border-border-warm text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(memory)}
                aria-label={t.memories.deleteMemory}
                className="p-2 rounded-full bg-cream border border-border-warm text-taupe-readable hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-2 rounded-full bg-cream border border-border-warm text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3D Flip Card Stage */}
        <div className="flip-perspective">
          <div
            className={`flip-card-inner w-full min-h-[500px] sm:min-h-[540px] ${
              flipped ? "is-flipped" : ""
            }`}
          >
            {/* FRONT FACE — Large Polaroid */}
            <div
              aria-hidden={flipped}
              className="flip-card-face absolute inset-0 bg-polaroid border border-border-warm rounded-md shadow-notebook p-4 pb-6 flex flex-col justify-between"
            >
              <div
                aria-hidden="true"
                className="washi-tape -top-3 left-1/2 -translate-x-1/2 -rotate-1"
              />

              <div className="relative aspect-square w-full overflow-hidden rounded-[3px] bg-desk">
                <img
                  src={currentPhoto.url}
                  alt={currentPhoto.caption || memory.caption}
                  className="w-full h-full object-cover"
                />

                {memory.is_featured && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-cream/92 px-2.5 py-1 text-[11px] font-medium text-mocha shadow-xs">
                    <Star className="w-3 h-3 fill-sage text-sage" />
                    {t.memories.featuredBadge}
                  </span>
                )}

                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevPhoto}
                      aria-label="Previous photo"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-cream/88 text-mocha shadow-sm hover:bg-cream transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextPhoto}
                      aria-label="Next photo"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-cream/88 text-mocha shadow-sm hover:bg-cream transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                    <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5">
                      {photos.map((p, idx) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPhotoIdx(idx)}
                          aria-label={`Photo ${idx + 1}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === safeIndex
                              ? "w-5 bg-cream"
                              : "w-2 bg-cream/60 hover:bg-cream/85"
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              <div className="pt-4 px-1 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <h1 className="font-handwriting text-2xl sm:text-[26px] text-mocha leading-tight">
                    {memory.caption || "Untitled moment"}
                  </h1>
                  <p className="text-xs text-taupe-readable mt-1">
                    {formatDate(memory.memory_date, "long")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className="shrink-0 text-xs font-medium text-sage-hover hover:underline cursor-pointer"
                >
                  {t.memories.flipToBack} →
                </button>
              </div>
            </div>

            {/* BACK FACE — Handwritten Back of the Photograph */}
            <div
              aria-hidden={!flipped}
              className="flip-card-face flip-card-back absolute inset-0 bg-cream border border-border-warm rounded-md shadow-notebook p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-border-warm/80">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sage-hover">
                      {t.memories.storyLabel}
                    </p>
                    <h2 className="font-handwriting text-2xl text-mocha mt-1 leading-tight">
                      {memory.caption}
                    </h2>
                  </div>
                  <span className="text-[11px] font-mono text-taupe-readable shrink-0">
                    {memory.memory_date}
                  </span>
                </div>

                {/* Multi-photo thumbnail strip on the back too */}
                {photos.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {photos.map((photo, idx) => (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => setPhotoIdx(idx)}
                        className={`relative w-14 h-14 rounded-md overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                          idx === safeIndex
                            ? "border-sage scale-105"
                            : "border-border-warm opacity-75 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={photo.url}
                          alt={photo.caption || `Photo ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                    <span className="text-[11px] text-taupe-readable ml-1 shrink-0">
                      {safeIndex + 1}/{photos.length} {t.memories.photosCount}
                    </span>
                  </div>
                )}

                {/* Metadata Grid: Date, Location, People */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-desk/65 border border-border-warm/70 p-3.5 text-xs">
                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-sage mt-0.5 shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-taupe-readable">
                        {t.memories.dateLabel}
                      </span>
                      <span className="font-medium text-mocha">
                        {formatDate(memory.memory_date, "medium")}
                      </span>
                    </div>
                  </div>

                  {memory.location_name && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-sage mt-0.5 shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-taupe-readable">
                          {t.memories.locationLabel}
                        </span>
                        <span className="font-medium text-mocha">
                          {memory.location_name}
                        </span>
                      </div>
                    </div>
                  )}

                  {memory.people.length > 0 && (
                    <div className="sm:col-span-2 flex items-start gap-2 pt-1 border-t border-border-warm/60">
                      <Users className="w-3.5 h-3.5 text-sage mt-0.5 shrink-0" />
                      <div>
                        <span className="block text-[10px] uppercase tracking-wider text-taupe-readable mb-1">
                          {t.memories.peopleLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {memory.people.map((person) => (
                            <span
                              key={person}
                              className="rounded-full bg-cream border border-border-warm px-2.5 py-0.5 text-[11px] font-medium text-mocha"
                            >
                              {person}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Story Text */}
                <div className="rounded-xl bg-polaroid border border-border-warm/70 p-4">
                  <p className="text-sm text-mocha leading-[1.8] whitespace-pre-line">
                    {memory.story || "—"}
                  </p>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border-warm/70 flex items-center justify-between">
                <span className="font-handwriting text-base text-taupe-readable">
                  MY LITTLE ARCHIVE
                </span>
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className="text-xs font-medium text-sage-hover hover:underline cursor-pointer"
                >
                  ← {t.memories.flipToFront}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ModalDialog>
  );
}

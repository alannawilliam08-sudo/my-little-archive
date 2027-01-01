"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Quote, Sparkles } from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import type { VisionItemType } from "@/types/archive";

export function VisionFormModal({
  open,
  year,
  onClose,
}: {
  open: boolean;
  year: number;
  onClose: () => void;
}) {
  const { upsertVisionItem, uploadMediaFile } = useArchive();
  const { t } = useLanguage();

  const [type, setType] = useState<VisionItemType>("goal");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [deadline, setDeadline] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imagePath, setImagePath] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setType("goal");
    setTitle("");
    setContent("");
    setDeadline("");
    setImageUrl(null);
    setImagePath(null);
  }, [open]);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file, "vision");
      setImageUrl(uploaded.url);
      setImagePath(uploaded.path ?? null);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await upsertVisionItem({
        year,
        type,
        title: type === "goal" ? title.trim() || null : null,
        content: content.trim(),
        image_url:
          type === "image"
            ? imageUrl || "/demo-memories/dalat-morning.svg"
            : null,
        image_path: type === "image" ? imagePath : null,
        deadline: deadline || null,
        is_realized: false,
        realized_note: null,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const typeOptions: Array<{
    value: VisionItemType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { value: "image", label: t.dreamBoard.types.image, icon: ImagePlus },
    { value: "quote", label: t.dreamBoard.types.quote, icon: Quote },
    { value: "goal", label: t.dreamBoard.types.goal, icon: Sparkles },
  ];

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={`${t.dreamBoard.modal.title} (${year})`}
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Card Type Selector */}
        <div>
          <span className="block text-xs font-medium text-taupe-readable mb-1.5">
            {t.dreamBoard.modal.typeLabel}
          </span>
          <div className="grid grid-cols-3 gap-2">
            {typeOptions.map((opt) => {
              const Icon = opt.icon;
              const active = type === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border px-2 py-3 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-sage-tint border-sage text-mocha"
                      : "bg-polaroid border-border-warm text-taupe-readable hover:text-mocha"
                  }`}
                >
                  <Icon className="w-4 h-4 text-sage" />
                  <span className="text-center leading-tight">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Image Uploader */}
        {type === "image" && (
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="sr-only"
            />
            {imageUrl ? (
              <div className="relative rounded-xl overflow-hidden border border-border-warm bg-desk aspect-[16/10]">
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-2.5 right-2.5 rounded-lg bg-cream/92 px-3 py-1.5 text-xs font-medium text-mocha shadow-xs hover:bg-cream cursor-pointer"
                >
                  {t.dreamBoard.modal.uploadImage}
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
                className="w-full rounded-xl border border-dashed border-sage/60 bg-sage-tint/50 hover:bg-sage-tint py-8 flex flex-col items-center justify-center gap-2 text-sage-hover transition-colors cursor-pointer"
              >
                {uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <ImagePlus className="w-6 h-6" />
                )}
                <span className="text-xs font-medium">
                  {uploading
                    ? t.dreamBoard.modal.uploading
                    : t.dreamBoard.modal.uploadImage}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Goal Title */}
        {type === "goal" && (
          <div>
            <label
              htmlFor="vision-goal-title"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.modal.goalTitleLabel}
            </label>
            <input
              id="vision-goal-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.dreamBoard.modal.goalTitlePlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>
        )}

        {/* Caption / Quote / Reflection Note */}
        <div>
          <label
            htmlFor="vision-content"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {type === "image"
              ? t.dreamBoard.modal.captionLabel
              : type === "quote"
                ? t.dreamBoard.modal.quoteLabel
                : t.dreamBoard.modal.goalNoteLabel}
          </label>
          <textarea
            id="vision-content"
            required={type !== "goal"}
            rows={type === "quote" ? 4 : 3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={
              type === "image"
                ? t.dreamBoard.modal.captionPlaceholder
                : type === "quote"
                  ? t.dreamBoard.modal.quotePlaceholder
                  : t.dreamBoard.modal.goalNotePlaceholder
            }
            className={`textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none ${
              type === "quote"
                ? "font-serif text-base italic"
                : type === "image"
                  ? "font-handwriting text-lg"
                  : "text-sm"
            }`}
          />
        </div>

        {/* Optional Target Date (Image / Goal) */}
        {type !== "quote" && (
          <div>
            <label
              htmlFor="vision-deadline"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.dreamBoard.modal.deadlineLabel}
            </label>
            <input
              id="vision-deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
            />
          </div>
        )}

        <div className="pt-2 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
          >
            {t.dreamBoard.modal.cancel}
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-sage px-4 py-2 text-xs font-medium text-cream hover:bg-sage-hover disabled:opacity-60 cursor-pointer"
          >
            {t.dreamBoard.modal.save}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

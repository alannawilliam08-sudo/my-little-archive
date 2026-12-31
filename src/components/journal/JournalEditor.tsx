"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bold,
  Check,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  List,
  Loader2,
  PenLine,
  Plus,
  Quote,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useI18n } from "@/lib/i18n";
import { ModalDialog } from "@/components/ui/ModalDialog";
import {
  DEFAULT_JOURNAL_TAGS,
  type JournalEntry,
  type MediaAttachment,
} from "@/types/archive";

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-mocha">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function MarkdownPreview({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);
  return (
    <div className="space-y-4 text-[15.5px] leading-[1.85] text-mocha min-h-[280px]">
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith("## ")) {
          return (
            <h2
              key={index}
              className="font-serif text-xl font-semibold text-mocha pt-2"
            >
              {renderInlineFormatting(trimmed.slice(3))}
            </h2>
          );
        }

        if (trimmed.startsWith("> ")) {
          return (
            <blockquote
              key={index}
              className="border-l-2 border-sage pl-4 italic text-taupe-readable font-serif text-base"
            >
              {renderInlineFormatting(trimmed.replace(/^>\s*/gm, ""))}
            </blockquote>
          );
        }

        const lines = trimmed.split("\n");
        if (lines.every((l) => /^[-*]\s+/.test(l.trim()))) {
          return (
            <ul key={index} className="list-disc pl-6 space-y-1.5">
              {lines.map((line, li) => (
                <li key={li}>
                  {renderInlineFormatting(line.trim().replace(/^[-*]\s+/, ""))}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="whitespace-pre-line">
            {renderInlineFormatting(trimmed)}
          </p>
        );
      })}
    </div>
  );
}

export function JournalEditor({
  existingEntry,
  initialPrompt,
}: {
  existingEntry?: JournalEntry;
  initialPrompt?: string | null;
}) {
  const router = useRouter();
  const { upsertJournal, deleteJournal, uploadMediaFile } = useArchive();
  const { t, translateTag } = useI18n();

  const [entryId, setEntryId] = useState<string | undefined>(existingEntry?.id);
  const [title, setTitle] = useState(existingEntry?.title ?? "");
  const [content, setContent] = useState(existingEntry?.content ?? "");
  const [entryDate, setEntryDate] = useState(
    existingEntry?.entry_date ?? todayIso()
  );
  const [tags, setTags] = useState<string[]>(existingEntry?.tags ?? []);
  const [customTag, setCustomTag] = useState("");
  const [media, setMedia] = useState<MediaAttachment[]>(
    existingEntry?.media ?? []
  );
  const [prompt] = useState<string | null>(
    existingEntry?.prompt ?? initialPrompt ?? null
  );
  const [isDraft, setIsDraft] = useState<boolean>(
    existingEntry ? existingEntry.is_draft : true
  );
  const [previewMode, setPreviewMode] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
    existingEntry ? "saved" : "idle"
  );
  const [uploading, setUploading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasHydratedRef = useRef(false);

  const persist = useCallback(
    async (draftOverride?: boolean) => {
      const nextDraft = draftOverride ?? isDraft;
      setSaveState("saving");
      const saved = await upsertJournal({
        id: entryId,
        title: title.trim(),
        content,
        prompt,
        entry_date: entryDate,
        tags,
        media,
        is_draft: nextDraft,
        created_at: existingEntry?.created_at,
      });
      setEntryId(saved.id);
      setIsDraft(nextDraft);
      setSaveState("saved");
      return saved;
    },
    [
      entryId,
      title,
      content,
      prompt,
      entryDate,
      tags,
      media,
      isDraft,
      existingEntry?.created_at,
      upsertJournal,
    ]
  );

  // Debounced quiet auto-save whenever user writes
  useEffect(() => {
    if (!hasHydratedRef.current) {
      hasHydratedRef.current = true;
      return;
    }

    const hasMeaningfulContent =
      title.trim().length > 0 || content.trim().length > 0 || media.length > 0;
    if (!hasMeaningfulContent) return;

    setSaveState("saving");
    const timer = setTimeout(() => {
      void persist(isDraft);
    }, 1100);

    return () => clearTimeout(timer);
  }, [title, content, entryDate, tags, media, isDraft, persist]);

  const toggleTag = (tag: string) => {
    setTags((prev) =>
      prev.includes(tag) ? prev.filter((item) => item !== tag) : [...prev, tag]
    );
  };

  const addCustomTag = () => {
    const cleaned = customTag.trim();
    if (!cleaned) return;
    if (!tags.includes(cleaned)) {
      setTags((prev) => [...prev, cleaned]);
    }
    setCustomTag("");
  };

  const applyFormat = (kind: "bold" | "italic" | "quote" | "heading" | "list") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    let insertion = "";

    if (kind === "bold") insertion = `**${selected || "bold text"}**`;
    if (kind === "italic") insertion = `*${selected || "italic text"}*`;
    if (kind === "quote") insertion = `\n> ${selected || "A quiet thought..."}`;
    if (kind === "heading") insertion = `\n## ${selected || "Subheading"}`;
    if (kind === "list") insertion = `\n- ${selected || "Note"}`;

    const next = content.slice(0, start) + insertion + content.slice(end);
    setContent(next);
    setPreviewMode(false);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + insertion.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const uploaded: MediaAttachment[] = [];
      for (const file of Array.from(files)) {
        const attachment = await uploadMediaFile(file, "journals");
        uploaded.push(attachment);
      }
      setMedia((prev) => [...prev, ...uploaded]);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const removeMedia = (id: string) => {
    setMedia((prev) => prev.filter((m) => m.id !== id));
  };

  const handlePublish = async () => {
    await persist(false);
    router.push("/journal");
  };

  const handleSaveDraft = async () => {
    await persist(true);
  };

  const handleConfirmDelete = async () => {
    if (entryId) {
      await deleteJournal(entryId);
    }
    setDeleteDialogOpen(false);
    router.push("/journal");
  };

  const availableTags = Array.from(new Set([...DEFAULT_JOURNAL_TAGS, ...tags]));

  return (
    <div className="max-w-3xl mx-auto pb-16 sm:pb-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-taupe-readable hover:text-mocha transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t.journal.editor.backToJournal}
        </Link>

        {/* Quiet Save Status Indicator (No word counts, no streaks) */}
        <div
          aria-live="polite"
          className="inline-flex items-center gap-1.5 text-xs text-taupe-readable"
        >
          {saveState === "saving" && (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sage" />
              <span>{t.journal.editor.saving}</span>
            </>
          )}
          {saveState === "saved" && (
            <>
              <Check className="w-3.5 h-3.5 text-sage" />
              <span>{t.journal.editor.saved}</span>
            </>
          )}
        </div>
      </div>

      {/* Centered Cream Paper Sheet */}
      <article className="rounded-2xl border border-border-warm bg-polaroid shadow-paper p-5 sm:p-9 space-y-6">
        {/* Date & Draft Badge Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-taupe-readable">
            <span>{t.journal.editor.dateLabel}</span>
            <input
              type="date"
              value={entryDate}
              onChange={(e) => setEntryDate(e.target.value)}
              className="rounded-lg border border-border-warm bg-cream px-2.5 py-1 text-xs font-medium text-mocha focus:border-sage focus:outline-none"
            />
          </label>

          {isDraft && (
            <span className="rounded-full bg-desk border border-border-warm px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-taupe-readable">
              {t.journal.draftBadge}
            </span>
          )}
        </div>

        {/* Pre-filled Gentle Prompt Banner */}
        {prompt && (
          <div className="rounded-xl bg-sage-tint/85 border border-sage/25 px-4 py-3 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-sage shrink-0 mt-0.5" />
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-widest text-sage-hover">
                {t.journal.editor.promptUsed}
              </span>
              <p className="font-serif text-base text-mocha italic mt-0.5">
                “{prompt}”
              </p>
            </div>
          </div>
        )}

        {/* Large Serif Title Input */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.journal.editor.titlePlaceholder}
          aria-label="Journal entry title"
          className="w-full bg-transparent font-serif text-2xl sm:text-4xl font-semibold text-mocha placeholder:text-taupe/55 focus:outline-none leading-tight"
        />

        {/* Tag Selector */}
        <div className="space-y-2 pb-4 border-b border-border-warm/75">
          <div className="flex flex-wrap items-center gap-1.5">
            {availableTags.map((tag) => {
              const active = tags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  aria-pressed={active}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-sage text-cream"
                      : "bg-desk/75 text-taupe-readable hover:text-mocha hover:bg-desk"
                  }`}
                >
                  {translateTag(tag)}
                </button>
              );
            })}
            <div className="inline-flex items-center rounded-full border border-border-warm bg-cream px-2.5 py-0.5">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustomTag();
                  }
                }}
                placeholder={t.journal.editor.addCustomTagPlaceholder}
                className="w-28 bg-transparent text-xs text-mocha placeholder:text-taupe/70 focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomTag}
                aria-label={t.journal.editor.addTag}
                className="text-sage-hover hover:text-mocha cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Rich Text Body or Formatted Preview */}
        {previewMode ? (
          <MarkdownPreview content={content} />
        ) : (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t.journal.editor.bodyPlaceholder}
            rows={12}
            className="textarea-auto w-full min-h-[280px] bg-transparent text-[15.5px] leading-[1.85] text-mocha placeholder:text-taupe/60 focus:outline-none"
          />
        )}

        {/* Inline Media Gallery */}
        {media.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            {media.map((item) => (
              <figure
                key={item.id}
                className="relative rounded-xl border border-border-warm bg-cream p-2.5 shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => removeMedia(item.id)}
                  aria-label="Remove attachment"
                  className="absolute top-4 right-4 z-10 p-1 rounded-full bg-mocha/75 text-cream hover:bg-mocha transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
                {item.type === "video" ? (
                  <video
                    src={item.url}
                    controls
                    className="w-full max-h-64 rounded-lg bg-desk"
                  />
                ) : (
                  <img
                    src={item.url}
                    alt={item.caption || "Journal attachment"}
                    className="w-full max-h-64 object-cover rounded-lg bg-desk"
                  />
                )}
                <input
                  type="text"
                  value={item.caption ?? ""}
                  onChange={(e) =>
                    setMedia((prev) =>
                      prev.map((m) =>
                        m.id === item.id ? { ...m, caption: e.target.value } : m
                      )
                    )
                  }
                  placeholder="Add a quiet caption..."
                  className="mt-2 w-full bg-transparent font-handwriting text-base text-taupe-readable placeholder:text-taupe/55 focus:outline-none px-1"
                />
              </figure>
            ))}
          </div>
        )}

        {/* Sticky Keyboard-Aware Formatting & Action Toolbar */}
        <div className="sticky bottom-16 md:bottom-4 z-20 -mx-2 px-3 py-2.5 rounded-xl bg-cream/95 backdrop-blur-md border border-border-warm shadow-paper flex flex-wrap items-center justify-between gap-2">
          {/* Formatting & Media Controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => applyFormat("bold")}
              title={t.journal.editor.formatting.bold}
              aria-label={t.journal.editor.formatting.bold}
              className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("italic")}
              title={t.journal.editor.formatting.italic}
              aria-label={t.journal.editor.formatting.italic}
              className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("heading")}
              title={t.journal.editor.formatting.heading}
              aria-label={t.journal.editor.formatting.heading}
              className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("quote")}
              title={t.journal.editor.formatting.quote}
              aria-label={t.journal.editor.formatting.quote}
              className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormat("list")}
              title={t.journal.editor.formatting.list}
              aria-label={t.journal.editor.formatting.list}
              className="p-2 rounded-lg text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              <List className="w-4 h-4" />
            </button>

            <div className="w-px h-5 bg-border-warm mx-1" />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              onChange={handleMediaUpload}
              className="sr-only"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title={t.journal.editor.addMedia}
              aria-label={t.journal.editor.addMedia}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-4 h-4 animate-spin text-sage" />
              ) : (
                <ImagePlus className="w-4 h-4 text-sage" />
              )}
              <span className="hidden sm:inline">
                {uploading
                  ? t.journal.editor.uploadingMedia
                  : t.journal.editor.addMedia}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewMode((p) => !p)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                previewMode
                  ? "bg-sage-tint text-sage-hover"
                  : "text-taupe-readable hover:text-mocha hover:bg-desk"
              }`}
            >
              {previewMode ? (
                <>
                  <PenLine className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {t.journal.editor.formatting.write}
                  </span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">
                    {t.journal.editor.formatting.preview}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* Publish / Draft / Delete */}
          <div className="flex items-center gap-2 ml-auto">
            {entryId && (
              <button
                type="button"
                onClick={() => setDeleteDialogOpen(true)}
                aria-label={t.journal.editor.delete}
                className="p-2 rounded-lg text-taupe-readable hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveDraft}
              className="rounded-lg border border-border-warm bg-polaroid px-3 py-1.5 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
            >
              {t.journal.editor.saveDraft}
            </button>
            <button
              type="button"
              onClick={handlePublish}
              className="rounded-lg bg-sage px-3.5 py-1.5 text-xs font-medium text-cream hover:bg-sage-hover transition-colors cursor-pointer"
            >
              {existingEntry && !existingEntry.is_draft
                ? t.journal.editor.update
                : t.journal.editor.publish}
            </button>
          </div>
        </div>
      </article>

      {/* Delete Confirmation Native Modal */}
      <ModalDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        title={t.journal.editor.deleteConfirmTitle}
        maxWidthClass="max-w-md"
      >
        <p className="text-sm text-taupe-readable leading-relaxed">
          {t.journal.editor.deleteConfirmDesc}
        </p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            autoFocus
            onClick={() => setDeleteDialogOpen(false)}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
          >
            {t.journal.editor.cancel}
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            className="rounded-xl bg-[#A45342] px-4 py-2 text-xs font-medium text-cream hover:bg-[#8E4333] transition-colors cursor-pointer"
          >
            {t.journal.editor.confirmDelete}
          </button>
        </div>
      </ModalDialog>
    </div>
  );
}

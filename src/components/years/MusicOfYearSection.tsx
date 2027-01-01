"use client";

import React, { useMemo, useState } from "react";
import { Disc3, ExternalLink, Music, Play, Plus, Trash2 } from "lucide-react";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import { ModalDialog } from "@/components/ui/ModalDialog";

function getEmbedInfo(url: string | null): {
  type: "spotify" | "youtube" | null;
  embedUrl: string | null;
} {
  if (!url) return { type: null, embedUrl: null };
  const spotifyMatch =
    /open\.spotify\.com\/(track|album|playlist)\/([a-zA-Z0-9]+)/.exec(url);
  if (spotifyMatch) {
    return {
      type: "spotify",
      embedUrl: `https://open.spotify.com/embed/${spotifyMatch[1]}/${spotifyMatch[2]}?utm_source=generator&theme=0`,
    };
  }
  const ytMatch =
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{6,})/.exec(url);
  if (ytMatch) {
    return {
      type: "youtube",
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`,
    };
  }
  return { type: null, embedUrl: null };
}

export function MusicOfYearSection({ year }: { year: number }) {
  const { yearSongs, addYearSong, deleteYearSong } = useArchive();
  const { t } = useLanguage();

  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [note, setNote] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [expandedEmbedId, setExpandedEmbedId] = useState<string | null>(null);

  const songs = useMemo(
    () => yearSongs.filter((s) => s.year === year),
    [yearSongs, year]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim()) return;
    setSaving(true);
    try {
      await addYearSong({
        year,
        title: title.trim(),
        artist: artist.trim(),
        note: note.trim() || null,
        media_url: mediaUrl.trim() || null,
      });
      setTitle("");
      setArtist("");
      setNote("");
      setMediaUrl("");
      setModalOpen(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="lg:col-span-12 rounded-2xl border border-border-warm bg-polaroid p-5 sm:p-7 shadow-paper space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Disc3 className="w-4 h-4 text-sage shrink-0" />
            <h3 className="font-serif text-xl font-semibold text-mocha">
              {t.years.music.title}
            </h3>
          </div>
          <p className="text-xs text-taupe-readable mt-0.5">
            {t.years.music.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-sage px-3.5 py-2 text-xs font-semibold text-cream hover:bg-sage-hover transition-colors cursor-pointer shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          {t.years.music.addSong}
        </button>
      </div>

      {songs.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border-warm bg-cream/65 py-9 px-4 text-center">
          <Music className="w-5 h-5 text-taupe mx-auto mb-2" />
          <p className="text-sm text-taupe-readable">{t.years.music.empty}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {songs.map((song, idx) => {
            const embed = getEmbedInfo(song.media_url);
            const isExpanded = expandedEmbedId === song.id;

            return (
              <div
                key={song.id}
                className="rounded-xl border border-border-warm/90 bg-cream/85 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-sage-tint border border-sage/30 flex items-center justify-center shrink-0 text-xs font-serif font-semibold text-sage-hover">
                      {String(idx + 1).padStart(2, "0")}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-serif text-base font-semibold text-mocha leading-snug">
                        {song.title}
                      </h4>
                      <p className="text-xs font-medium text-taupe-readable mt-0.5">
                        {song.artist}
                      </p>
                      {song.note && (
                        <p className="text-xs text-mocha/85 mt-2 leading-relaxed italic">
                          “{song.note}”
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteYearSong(song.id)}
                    aria-label={t.years.music.removeSong}
                    className="p-1 rounded-lg text-taupe hover:text-[#9C4A3A] hover:bg-[#FBF1EE] transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {song.media_url && (
                  <div className="space-y-2 pt-2 border-t border-border-warm/70">
                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={song.media_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage-hover hover:underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        {t.years.music.listenLink}
                      </a>

                      {embed.embedUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedEmbedId(isExpanded ? null : song.id)
                          }
                          className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-2.5 py-0.5 text-[11px] font-medium text-mocha hover:bg-sage/20 transition-colors cursor-pointer"
                        >
                          <Play className="w-3 h-3 text-sage" />
                          {isExpanded
                            ? t.years.music.hidePlayer
                            : t.years.music.togglePlayer}
                        </button>
                      )}
                    </div>

                    {isExpanded && embed.embedUrl && (
                      <div className="rounded-lg overflow-hidden border border-border-warm bg-polaroid">
                        <iframe
                          src={embed.embedUrl}
                          title={`${song.title} — ${song.artist}`}
                          width="100%"
                          height={embed.type === "spotify" ? 80 : 180}
                          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                          loading="lazy"
                          className="block w-full"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Song Modal */}
      <ModalDialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={t.years.music.modal.title.replace("{year}", String(year))}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="song-title"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.years.music.modal.songTitleLabel}
            </label>
            <input
              id="song-title"
              type="text"
              required
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t.years.music.modal.songTitlePlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="song-artist"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.years.music.modal.artistLabel}
            </label>
            <input
              id="song-artist"
              type="text"
              required
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder={t.years.music.modal.artistPlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="song-note"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.years.music.modal.noteLabel}
            </label>
            <textarea
              id="song-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.years.music.modal.notePlaceholder}
              className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="song-url"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.years.music.modal.mediaUrlLabel}
            </label>
            <input
              id="song-url"
              type="url"
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder={t.years.music.modal.mediaUrlPlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk cursor-pointer"
            >
              {t.years.music.modal.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-sage px-4 py-2 text-xs font-semibold text-cream hover:bg-sage-hover disabled:opacity-60 cursor-pointer"
            >
              {t.years.music.modal.save}
            </button>
          </div>
        </form>
      </ModalDialog>
    </section>
  );
}

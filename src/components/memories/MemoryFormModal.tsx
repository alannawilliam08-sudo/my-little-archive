"use client";

import React, { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, MapPin, Plus, Search, Star, X } from "lucide-react";
import { ModalDialog } from "@/components/ui/ModalDialog";
import { useArchive } from "@/lib/archive-store";
import { useLanguage } from "@/context/LanguageContext";
import type { MemoryItem, MemoryPhoto } from "@/types/archive";

interface NominatimPlace {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
}

export function MemoryFormModal({
  open,
  initialMemory,
  onClose,
}: {
  open: boolean;
  initialMemory: MemoryItem | null;
  onClose: () => void;
}) {
  const { upsertMemory, uploadMediaFile } = useArchive();
  const { t } = useLanguage();

  const [caption, setCaption] = useState("");
  const [story, setStory] = useState("");
  const [memoryDate, setMemoryDate] = useState(todayIso());
  const [locationName, setLocationName] = useState("");
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [locationQuery, setLocationQuery] = useState("");
  const [searchingLocation, setSearchingLocation] = useState(false);
  const [locationResults, setLocationResults] = useState<NominatimPlace[]>([]);
  const [locationNotFound, setLocationNotFound] = useState(false);

  const [people, setPeople] = useState<string[]>([]);
  const [personInput, setPersonInput] = useState("");
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const [isFeatured, setIsFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    if (initialMemory) {
      setCaption(initialMemory.caption);
      setStory(initialMemory.story);
      setMemoryDate(initialMemory.memory_date);
      setLocationName(initialMemory.location_name ?? "");
      setLatitude(initialMemory.latitude);
      setLongitude(initialMemory.longitude);
      setPeople(initialMemory.people);
      setPhotos(initialMemory.photos);
      setIsFeatured(initialMemory.is_featured);
    } else {
      setCaption("");
      setStory("");
      setMemoryDate(todayIso());
      setLocationName("");
      setLatitude(null);
      setLongitude(null);
      setPeople([]);
      setPhotos([]);
      setIsFeatured(false);
    }
    setPersonInput("");
    setLocationQuery("");
    setLocationResults([]);
    setLocationNotFound(false);
  }, [initialMemory, open]);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const added: MemoryPhoto[] = [];
      for (const file of Array.from(files)) {
        const res = await uploadMediaFile(file, "memories");
        added.push({
          id: res.id,
          path: res.path,
          url: res.url,
          caption: res.caption,
        });
      }
      setPhotos((prev) => [...prev, ...added]);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSearchPlace = async () => {
    const q = locationQuery.trim();
    if (!q) return;

    setSearchingLocation(true);
    setLocationNotFound(false);
    setLocationResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
        q
      )}`;
      const res = await fetch(url, {
        headers: {
          Accept: "application/json",
        },
      });
      if (!res.ok) throw new Error("Geocoding failed");
      const data = (await res.json()) as NominatimPlace[];
      if (Array.isArray(data) && data.length > 0) {
        setLocationResults(data);
      } else {
        setLocationNotFound(true);
      }
    } catch {
      setLocationNotFound(true);
    } finally {
      setSearchingLocation(false);
    }
  };

  const handlePickPlace = (place: NominatimPlace) => {
    const shortName = place.display_name
      .split(",")
      .slice(0, 2)
      .map((s) => s.trim())
      .join(", ");
    setLocationName(shortName || place.display_name);
    setLatitude(Number(place.lat));
    setLongitude(Number(place.lon));
    setLocationResults([]);
    setLocationQuery("");
    setLocationNotFound(false);
  };

  const addPerson = () => {
    const cleaned = personInput.trim();
    if (!cleaned) return;
    if (!people.includes(cleaned)) {
      setPeople((prev) => [...prev, cleaned]);
    }
    setPersonInput("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const finalPhotos: MemoryPhoto[] =
        photos.length > 0
          ? photos
          : [
              {
                id: `placeholder-${Date.now()}`,
                url: "/demo-memories/night-desk.svg",
                caption: caption.trim(),
              },
            ];

      await upsertMemory({
        id: initialMemory?.id,
        caption: caption.trim() || "Quiet memory",
        story: story.trim(),
        memory_date: memoryDate,
        photos: finalPhotos,
        people,
        location_name: locationName.trim() || null,
        latitude,
        longitude,
        is_featured: isFeatured,
        created_at: initialMemory?.created_at,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={
        initialMemory
          ? t.memories.modal.editTitle
          : t.memories.modal.createTitle
      }
      maxWidthClass="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Photos Uploader */}
        <div>
          <label className="block text-xs font-medium text-taupe-readable mb-1.5">
            {t.memories.modal.photosLabel}
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoUpload}
            className="sr-only"
          />

          <div className="flex flex-wrap items-center gap-2.5">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="relative w-20 h-20 rounded-lg overflow-hidden border border-border-warm bg-desk"
              >
                <img
                  src={photo.url}
                  alt={photo.caption || "Uploaded memory"}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
                  }
                  aria-label="Remove photo"
                  className="absolute top-1 right-1 p-0.5 rounded-full bg-mocha/80 text-cream hover:bg-mocha cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="w-20 h-20 rounded-lg border border-dashed border-sage/60 bg-sage-tint/50 hover:bg-sage-tint flex flex-col items-center justify-center gap-1 text-sage-hover transition-colors cursor-pointer"
            >
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <ImagePlus className="w-5 h-5" />
              )}
              <span className="text-[10px] font-medium px-1 text-center leading-tight">
                {t.memories.modal.uploadPhotos}
              </span>
            </button>
          </div>
        </div>

        {/* Caption */}
        <div>
          <label
            htmlFor="memory-caption"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {t.memories.modal.captionLabel}
          </label>
          <input
            id="memory-caption"
            type="text"
            required
            autoFocus
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder={t.memories.modal.captionPlaceholder}
            className="w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2 font-handwriting text-xl text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
          />
        </div>

        {/* Date & Location Name */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="memory-date"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.memories.modal.dateLabel}
            </label>
            <input
              id="memory-date"
              type="date"
              required
              value={memoryDate}
              onChange={(e) => setMemoryDate(e.target.value)}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3 py-2 text-sm text-mocha focus:border-sage focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="memory-location"
              className="block text-xs font-medium text-taupe-readable mb-1"
            >
              {t.memories.modal.locationLabel}
            </label>
            <input
              id="memory-location"
              type="text"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
              placeholder={t.memories.modal.locationPlaceholder}
              className="w-full rounded-xl border border-border-warm bg-polaroid px-3 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
          </div>
        </div>

        {/* Phase 3: Nominatim Location Search Picker */}
        <div className="rounded-xl border border-border-warm/90 bg-desk/50 p-3 space-y-2">
          <label
            htmlFor="memory-location-search"
            className="block text-[11px] font-medium text-taupe-readable"
          >
            {t.memories.map.searchLocationLabel}
          </label>
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-taupe absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="memory-location-search"
                type="text"
                value={locationQuery}
                onChange={(e) => setLocationQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleSearchPlace();
                  }
                }}
                placeholder={t.memories.map.searchLocationPlaceholder}
                className="w-full rounded-lg border border-border-warm bg-polaroid pl-8 pr-3 py-1.5 text-xs text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
              />
            </div>
            <button
              type="button"
              disabled={searchingLocation}
              onClick={handleSearchPlace}
              className="rounded-lg bg-sage px-3 py-1.5 text-xs font-medium text-cream hover:bg-sage-hover disabled:opacity-60 transition-colors cursor-pointer shrink-0"
            >
              {searchingLocation
                ? t.memories.map.searching
                : t.memories.map.searchButton}
            </button>
          </div>

          {locationResults.length > 0 && (
            <ul className="rounded-lg border border-border-warm bg-polaroid divide-y divide-border-warm/70 max-h-36 overflow-y-auto">
              {locationResults.map((place) => (
                <li key={place.place_id}>
                  <button
                    type="button"
                    onClick={() => handlePickPlace(place)}
                    className="w-full text-left px-3 py-2 text-xs text-mocha hover:bg-sage-tint/70 flex items-start gap-2 cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 text-sage shrink-0 mt-0.5" />
                    <span className="line-clamp-2">{place.display_name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {locationNotFound && (
            <p className="text-[11px] text-taupe-readable">
              {t.memories.map.noResults}
            </p>
          )}

          {latitude !== null && longitude !== null && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-2.5 py-0.5 text-[11px] font-medium text-sage-hover">
                <MapPin className="w-3 h-3" />
                {t.memories.map.coordsSaved
                  .replace("{lat}", latitude.toFixed(4))
                  .replace("{lng}", longitude.toFixed(4))}
              </span>
              <button
                type="button"
                onClick={() => {
                  setLatitude(null);
                  setLongitude(null);
                }}
                className="text-[11px] text-taupe-readable hover:text-mocha cursor-pointer"
              >
                {t.memories.map.clearCoords}
              </button>
            </div>
          )}
        </div>

        {/* People Present */}
        <div>
          <label
            htmlFor="memory-people"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {t.memories.modal.peopleLabel}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="memory-people"
              type="text"
              value={personInput}
              onChange={(e) => setPersonInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addPerson();
                }
              }}
              placeholder={t.memories.modal.peoplePlaceholder}
              className="flex-1 rounded-xl border border-border-warm bg-polaroid px-3 py-2 text-sm text-mocha placeholder:text-taupe/65 focus:border-sage focus:outline-none"
            />
            <button
              type="button"
              onClick={addPerson}
              aria-label="Add person"
              className="rounded-xl border border-border-warm bg-desk px-3 py-2 text-mocha hover:bg-sage-tint transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          {people.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {people.map((person) => (
                <span
                  key={person}
                  className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-2.5 py-0.5 text-xs font-medium text-mocha"
                >
                  {person}
                  <button
                    type="button"
                    onClick={() =>
                      setPeople((prev) => prev.filter((p) => p !== person))
                    }
                    aria-label={`Remove ${person}`}
                    className="text-taupe-readable hover:text-mocha cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Story & Emotion */}
        <div>
          <label
            htmlFor="memory-story"
            className="block text-xs font-medium text-taupe-readable mb-1"
          >
            {t.memories.modal.storyLabel}
          </label>
          <textarea
            id="memory-story"
            rows={4}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            placeholder={t.memories.modal.storyPlaceholder}
            className="textarea-auto w-full rounded-xl border border-border-warm bg-polaroid px-3.5 py-2.5 text-sm text-mocha placeholder:text-taupe/65 leading-relaxed focus:border-sage focus:outline-none"
          />
        </div>

        {/* Pin to Desk Toggle */}
        <label className="flex items-center gap-2.5 rounded-xl bg-sage-tint/60 border border-sage/20 px-3.5 py-2.5 text-xs font-medium text-mocha cursor-pointer">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="w-4 h-4 rounded accent-sage"
          />
          <Star className="w-3.5 h-3.5 text-sage shrink-0" />
          <span>{t.memories.modal.featureToggle}</span>
        </label>

        {/* Footer Buttons */}
        <div className="pt-2 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-border-warm bg-polaroid px-4 py-2 text-xs font-medium text-mocha hover:bg-desk transition-colors cursor-pointer"
          >
            {t.memories.modal.cancel}
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="rounded-xl bg-sage px-4 py-2 text-xs font-medium text-cream hover:bg-sage-hover disabled:opacity-60 transition-colors cursor-pointer"
          >
            {t.memories.modal.save}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}

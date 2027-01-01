import {
  isLetterLocked,
  type AboutSnapshot,
  type BucketListItem,
  type FavoriteItem,
  type JournalEntry,
  type LetterItem,
  type MemoryItem,
  type VisionItem,
  type YearEntry,
  type YearSong,
} from "@/types/archive";

export interface ArchiveExportBundle {
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  visionItems: VisionItem[];
  letters: LetterItem[];
  aboutSnapshots: AboutSnapshot[];
  yearSongs: YearSong[];
  favorites: FavoriteItem[];
  bucketList: BucketListItem[];
}

export interface ArchiveExportPayload {
  archive: string;
  exportedAt: string;
  version: string;
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  year_songs: YearSong[];
  vision_items: VisionItem[];
  bucket_list: BucketListItem[];
  letters: Array<
    Omit<LetterItem, "content"> & {
      is_sealed: boolean;
      content: string | null;
    }
  >;
  about_snapshots: AboutSnapshot[];
  favorites: FavoriteItem[];
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function todayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function exportArchiveAsJson(bundle: ArchiveExportBundle) {
  const payload: ArchiveExportPayload = {
    archive: "MY LITTLE ARCHIVE",
    exportedAt: new Date().toISOString(),
    version: "3.0",
    journals: bundle.journals,
    memories: bundle.memories,
    years: bundle.years,
    year_songs: bundle.yearSongs,
    vision_items: bundle.visionItems,
    bucket_list: bundle.bucketList,
    letters: bundle.letters.map((letter) => {
      const sealed = isLetterLocked(letter);
      return {
        ...letter,
        is_sealed: sealed,
        content: sealed ? null : letter.content,
      };
    }),
    about_snapshots: bundle.aboutSnapshots,
    favorites: bundle.favorites,
  };
  triggerDownload(
    `my-little-archive-${todayStamp()}.json`,
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8"
  );
}

export function exportArchiveAsMarkdown(bundle: ArchiveExportBundle) {
  const lines: string[] = [];
  lines.push("# MY LITTLE ARCHIVE");
  lines.push(`> Personal backup exported on ${todayStamp()}`);
  lines.push("");

  // 01. My Journal
  lines.push("---");
  lines.push("## 01. My Journal");
  lines.push("");

  const sortedJournals = [...bundle.journals].sort((a, b) =>
    b.entry_date.localeCompare(a.entry_date)
  );
  for (const entry of sortedJournals) {
    const status = entry.is_draft ? " *(Draft)*" : "";
    lines.push(`### ${entry.title || "Untitled Page"}${status}`);
    lines.push(`- **Date:** ${entry.entry_date}`);
    if (entry.tags.length > 0) {
      lines.push(`- **Tags:** ${entry.tags.join(", ")}`);
    }
    if (entry.prompt) {
      lines.push(`- **Prompt:** ${entry.prompt}`);
    }
    lines.push("");
    lines.push(entry.content.trim());
    lines.push("");
  }

  // 02. Memories
  lines.push("---");
  lines.push("## 02. Memories");
  lines.push("");

  const sortedMemories = [...bundle.memories].sort((a, b) =>
    b.memory_date.localeCompare(a.memory_date)
  );
  for (const memory of sortedMemories) {
    lines.push(`### ${memory.caption || "Untitled Memory"}`);
    lines.push(`- **Date:** ${memory.memory_date}`);
    if (memory.location_name) {
      lines.push(`- **Location:** ${memory.location_name}`);
    }
    if (memory.latitude !== null && memory.longitude !== null) {
      lines.push(`- **Coordinates:** ${memory.latitude}, ${memory.longitude}`);
    }
    if (memory.people.length > 0) {
      lines.push(`- **People:** ${memory.people.join(", ")}`);
    }
    lines.push("");
    lines.push(memory.story.trim());
    lines.push("");
  }

  // 03. My Years & Music of My Year
  lines.push("---");
  lines.push("## 03. My Years");
  lines.push("");

  const sortedYears = [...bundle.years].sort((a, b) => b.year - a.year);
  for (const yr of sortedYears) {
    lines.push(`### Year ${yr.year}`);
    const words = yr.three_words.filter(Boolean);
    if (words.length > 0) {
      lines.push(`**Year in Three Words:** ${words.join(" · ")}`);
      lines.push("");
    }
    if (yr.reflections.biggest_achievements) {
      lines.push("#### Biggest Achievements");
      lines.push(yr.reflections.biggest_achievements);
      lines.push("");
    }
    if (yr.reflections.best_memories) {
      lines.push("#### Best Memories");
      lines.push(yr.reflections.best_memories);
      lines.push("");
    }
    if (yr.reflections.hardest_challenges) {
      lines.push("#### Hardest Challenges");
      lines.push(yr.reflections.hardest_challenges);
      lines.push("");
    }
    if (yr.reflections.how_i_changed) {
      lines.push("#### How I Changed");
      lines.push(yr.reflections.how_i_changed);
      lines.push("");
    }
    if (yr.people_who_mattered.length > 0) {
      lines.push("#### People Who Mattered");
      lines.push(yr.people_who_mattered.join(", "));
      lines.push("");
    }
    if (yr.reflections.lessons_learned) {
      lines.push("#### Lessons Learned");
      lines.push(yr.reflections.lessons_learned);
      lines.push("");
    }
    if (yr.letter_to_past_self) {
      lines.push("#### Letter to My Past Self");
      lines.push(yr.letter_to_past_self);
      lines.push("");
    }

    const songsForYear = bundle.yearSongs.filter((s) => s.year === yr.year);
    if (songsForYear.length > 0) {
      lines.push("#### Music of My Year");
      for (const song of songsForYear) {
        const link = song.media_url ? ` (${song.media_url})` : "";
        lines.push(`- **${song.title}** — ${song.artist}${link}`);
        if (song.note) {
          lines.push(`  - ${song.note}`);
        }
      }
      lines.push("");
    }
  }

  // 04. Dream Board & Soft Bucket List
  lines.push("---");
  lines.push("## 04. Dream Board");
  lines.push("");

  const visionYears = Array.from(
    new Set(bundle.visionItems.map((v) => v.year))
  ).sort((a, b) => b - a);
  for (const yr of visionYears) {
    lines.push(`### ${yr} Vision Board`);
    const items = bundle.visionItems.filter((v) => v.year === yr);
    for (const item of items) {
      const stamp = item.is_realized ? " **[REALIZED]**" : "";
      const heading = item.title ? `${item.title} — ` : "";
      lines.push(
        `- **(${item.type})** ${heading}${item.content.replace(/\n/g, " ")}${stamp}`
      );
      if (item.deadline) {
        lines.push(`  - Target date: ${item.deadline}`);
      }
      if (item.is_realized && item.realized_note) {
        lines.push(`  - Reflection: ${item.realized_note}`);
      }
    }
    lines.push("");
  }

  if (bundle.bucketList.length > 0) {
    lines.push("### Soft Bucket List");
    for (const item of bundle.bucketList) {
      const mark = item.is_completed
        ? ` **[EXPERIENCED${item.completed_date ? ` · ${item.completed_date}` : ""}]**`
        : "";
      const cat = item.category ? ` *(${item.category})*` : "";
      lines.push(`- ${item.title}${cat}${mark}`);
      if (item.memory_note) {
        lines.push(`  - ${item.memory_note}`);
      }
    }
    lines.push("");
  }

  // 05. Letters to Myself
  lines.push("---");
  lines.push("## 05. Letters to Myself");
  lines.push("");

  const sortedLetters = [...bundle.letters].sort((a, b) =>
    b.written_date.localeCompare(a.written_date)
  );
  for (const letter of sortedLetters) {
    const sealed = isLetterLocked(letter);
    lines.push(
      `### ${letter.title || "Untitled Letter"}${sealed ? " *(Sealed)*" : ""}`
    );
    lines.push(`- **Recipient:** ${letter.recipient_type}`);
    lines.push(`- **Written:** ${letter.written_date}`);
    lines.push(`- **Unlock Date:** ${letter.unlock_date}`);
    lines.push("");
    if (sealed) {
      lines.push(
        `> *[Sealed time-capsule letter — unlocks on ${letter.unlock_date}]*`
      );
    } else {
      lines.push((letter.content ?? "").trim());
    }
    lines.push("");
  }

  // 06. About Me & Favorites Shelf
  lines.push("---");
  lines.push("## 06. About Me");
  lines.push("");

  const sortedSnapshots = [...bundle.aboutSnapshots].sort((a, b) => {
    if (a.year === null) return -1;
    if (b.year === null) return 1;
    return b.year - a.year;
  });
  for (const snap of sortedSnapshots) {
    lines.push(
      snap.year === null ? "### Current Profile" : `### ${snap.year} Snapshot`
    );
    const fields: Array<[string, string]> = [
      ["Personality & Values", snap.personality_values],
      ["Interests & Hobbies", snap.interests_hobbies],
      ["Things I Believe In", snap.beliefs],
      ["Things I Want to Learn", snap.want_to_learn],
      ["My Strengths & Weaknesses", snap.strengths_weaknesses],
      ["My Changing Perspectives", snap.changing_perspectives],
    ];
    for (const [label, val] of fields) {
      if (val.trim()) {
        lines.push(`#### ${label}`);
        lines.push(val.trim());
        lines.push("");
      }
    }
  }

  if (bundle.favorites.length > 0) {
    lines.push("### Favorites Shelf");
    const categories: Array<[string, string]> = [
      ["book", "Books"],
      ["movie", "Movies & Shows"],
      ["quote", "Favorite Quotes"],
    ];
    for (const [catKey, catLabel] of categories) {
      const items = bundle.favorites.filter((f) => f.category === catKey);
      if (items.length === 0) continue;
      lines.push(`#### ${catLabel}`);
      for (const item of items) {
        const by = item.creator ? ` — ${item.creator}` : "";
        lines.push(`- **${item.title}**${by}`);
        if (item.note) {
          lines.push(`  - ${item.note}`);
        }
      }
      lines.push("");
    }
  }

  triggerDownload(
    `my-little-archive-${todayStamp()}.md`,
    lines.join("\n"),
    "text/markdown;charset=utf-8"
  );
}

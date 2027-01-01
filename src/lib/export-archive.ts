import {
  isLetterLocked,
  type AboutSnapshot,
  type JournalEntry,
  type LetterItem,
  type MemoryItem,
  type VisionItem,
  type YearEntry,
} from "@/types/archive";

export interface ArchiveExportBundle {
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  visionItems: VisionItem[];
  letters: LetterItem[];
  aboutSnapshots: AboutSnapshot[];
}

export interface ArchiveExportPayload {
  archive: string;
  exportedAt: string;
  version: string;
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
  vision_items: VisionItem[];
  letters: Array<
    Omit<LetterItem, "content"> & {
      is_sealed: boolean;
      content: string | null;
    }
  >;
  about_snapshots: AboutSnapshot[];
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
    version: "2.0",
    journals: bundle.journals,
    memories: bundle.memories,
    years: bundle.years,
    vision_items: bundle.visionItems,
    letters: bundle.letters.map((letter) => {
      const sealed = isLetterLocked(letter);
      return {
        ...letter,
        is_sealed: sealed,
        content: sealed ? null : letter.content,
      };
    }),
    about_snapshots: bundle.aboutSnapshots,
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
    if (memory.people.length > 0) {
      lines.push(`- **People:** ${memory.people.join(", ")}`);
    }
    lines.push("");
    lines.push(memory.story.trim());
    lines.push("");
  }

  // 03. My Years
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
  }

  // 04. Dream Board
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
      lines.push(`- **(${item.type})** ${heading}${item.content.replace(/\n/g, " ")}${stamp}`);
      if (item.deadline) {
        lines.push(`  - Target date: ${item.deadline}`);
      }
      if (item.is_realized && item.realized_note) {
        lines.push(`  - Reflection: ${item.realized_note}`);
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
      lines.push(`> *[Sealed time-capsule letter — unlocks on ${letter.unlock_date}]*`);
    } else {
      lines.push((letter.content ?? "").trim());
    }
    lines.push("");
  }

  // 06. About Me & Annual Snapshots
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
      snap.year === null
        ? "### Current Profile"
        : `### ${snap.year} Snapshot`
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

  triggerDownload(
    `my-little-archive-${todayStamp()}.md`,
    lines.join("\n"),
    "text/markdown;charset=utf-8"
  );
}

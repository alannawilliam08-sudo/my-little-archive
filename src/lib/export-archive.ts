import type { JournalEntry, MemoryItem, YearEntry } from "@/types/archive";

export interface ArchiveExportPayload {
  archive: string;
  exportedAt: string;
  version: string;
  journals: JournalEntry[];
  memories: MemoryItem[];
  years: YearEntry[];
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

export function exportArchiveAsJson(
  journals: JournalEntry[],
  memories: MemoryItem[],
  years: YearEntry[]
) {
  const payload: ArchiveExportPayload = {
    archive: "MY LITTLE ARCHIVE",
    exportedAt: new Date().toISOString(),
    version: "1.0",
    journals,
    memories,
    years,
  };
  triggerDownload(
    `my-little-archive-${todayStamp()}.json`,
    JSON.stringify(payload, null, 2),
    "application/json;charset=utf-8"
  );
}

export function exportArchiveAsMarkdown(
  journals: JournalEntry[],
  memories: MemoryItem[],
  years: YearEntry[]
) {
  const lines: string[] = [];
  lines.push("# MY LITTLE ARCHIVE");
  lines.push(`> Personal backup exported on ${todayStamp()}`);
  lines.push("");

  lines.push("---");
  lines.push("## 01. My Journal");
  lines.push("");

  const sortedJournals = [...journals].sort((a, b) =>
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

  lines.push("---");
  lines.push("## 02. Memories");
  lines.push("");

  const sortedMemories = [...memories].sort((a, b) =>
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

  lines.push("---");
  lines.push("## 03. My Years");
  lines.push("");

  const sortedYears = [...years].sort((a, b) => b.year - a.year);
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

  triggerDownload(
    `my-little-archive-${todayStamp()}.md`,
    lines.join("\n"),
    "text/markdown;charset=utf-8"
  );
}

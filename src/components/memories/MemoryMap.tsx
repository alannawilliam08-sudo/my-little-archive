"use client";

import dynamic from "next/dynamic";
import type { MemoryItem } from "@/types/archive";

const DynamicMemoryMapCanvas = dynamic(
  () => import("@/components/memories/MemoryMapCanvas"),
  {
    ssr: false,
    loading: () => (
      <div className="h-[460px] sm:h-[540px] rounded-2xl border border-border-warm bg-desk/60 animate-pulse" />
    ),
  }
);

export function MemoryMap({
  memories,
  onSelectMemory,
}: {
  memories: MemoryItem[];
  onSelectMemory: (memory: MemoryItem) => void;
}) {
  return (
    <DynamicMemoryMapCanvas
      memories={memories}
      onSelectMemory={onSelectMemory}
    />
  );
}

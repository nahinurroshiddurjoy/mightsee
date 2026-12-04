"use client";

import { quickPrompts } from "@/lib/placeholder-data";

export function SuggestionChips({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {quickPrompts.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onSelect(item.prompt)}
          className="group inline-flex h-9 items-center gap-2 rounded-full border border-border bg-white/80 px-3.5 text-[13px] font-medium text-foreground/75 shadow-xs backdrop-blur transition-all hover:-translate-y-0.5 hover:border-violet-200 hover:bg-violet-50/60 hover:text-foreground hover:shadow-sm"
        >
          <span aria-hidden className="text-sm transition-transform group-hover:scale-110">
            {item.emoji}
          </span>
          {item.label}
        </button>
      ))}
    </div>
  );
}

import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex size-8 items-center justify-center overflow-hidden rounded-[10px] bg-linear-to-br from-violet-500 via-indigo-500 to-sky-400 shadow-[0_4px_14px_-4px_rgba(99,102,241,0.6)]",
        className
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[55%] text-white" fill="none">
        <path
          d="M4 18V7.5a1.5 1.5 0 0 1 2.6-1L12 12l5.4-5.5a1.5 1.5 0 0 1 2.6 1V18"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

"use client";

import * as React from "react";
import {
  Check,
  Copy,
  Hand,
  Maximize2,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
} from "lucide-react";

import type { CanvasScreen } from "@/components/workspace/workspace-types";
import { cn } from "@/lib/utils";

type DragState =
  | {
      kind: "screen";
      screenId: string;
      startClientX: number;
      startClientY: number;
      origX: number;
      origY: number;
    }
  | {
      kind: "pan";
      startClientX: number;
      startClientY: number;
      origPanX: number;
      origPanY: number;
    }
  | null;

export function DesignCanvas({
  screens,
  selectedScreenId,
  onSelectScreen,
  onMoveScreen,
  onRenameScreen,
  onDuplicateScreen,
  onAddScreen,
}: {
  screens: CanvasScreen[];
  selectedScreenId: string;
  onSelectScreen: (id: string) => void;
  onMoveScreen: (id: string, x: number, y: number) => void;
  onRenameScreen: (id: string, name: string) => void;
  onDuplicateScreen: (id: string) => void;
  onAddScreen: () => void;
}) {
  const [tool, setTool] = React.useState<"select" | "pan">("select");
  const [zoom, setZoom] = React.useState(0.62);
  const [pan, setPan] = React.useState({ x: 8, y: 40 });
  const [drag, setDrag] = React.useState<DragState>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [draftName, setDraftName] = React.useState("");

  function handleBackgroundPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setDrag({
      kind: "pan",
      startClientX: e.clientX,
      startClientY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    });
  }

  function handleScreenPointerDown(
    e: React.PointerEvent<HTMLDivElement>,
    screen: CanvasScreen
  ) {
    if (e.button !== 0) return;
    e.stopPropagation();
    onSelectScreen(screen.id);

    if (tool === "pan") {
      setDrag({
        kind: "pan",
        startClientX: e.clientX,
        startClientY: e.clientY,
        origPanX: pan.x,
        origPanY: pan.y,
      });
      return;
    }

    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
    setDrag({
      kind: "screen",
      screenId: screen.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: screen.x,
      origY: screen.y,
    });
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag) return;
    const dx = e.clientX - drag.startClientX;
    const dy = e.clientY - drag.startClientY;

    if (drag.kind === "pan") {
      setPan({ x: drag.origPanX + dx, y: drag.origPanY + dy });
    } else {
      onMoveScreen(
        drag.screenId,
        Math.round(drag.origX + dx / zoom),
        Math.round(drag.origY + dy / zoom)
      );
    }
  }

  function handlePointerUp() {
    setDrag(null);
  }

  function startRename(screen: CanvasScreen) {
    setEditingId(screen.id);
    setDraftName(screen.name);
  }

  function commitRename(id: string) {
    if (draftName.trim()) onRenameScreen(id, draftName.trim());
    setEditingId(null);
  }

  return (
    <section className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-[#fafafc]">
      {/* Top Canvas header bar */}
      <div className="z-20 flex h-12 shrink-0 items-center justify-between border-b border-border/60 bg-white px-4">
        <span className="text-[13px] font-bold tracking-tight text-foreground">
          Canvas
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-muted-foreground">
            {screens.length} {screens.length === 1 ? "screen" : "screens"}
          </span>
          <button
            type="button"
            onClick={onAddScreen}
            className="inline-flex h-7 items-center gap-1 rounded-full border border-border bg-white px-2.5 text-[11px] font-medium text-foreground/80 transition hover:border-violet-300 hover:bg-violet-50/50 hover:text-violet-700"
          >
            <Plus className="size-3" />
            Add screen
          </button>
        </div>
      </div>

      {/* Dotted draggable canvas viewport */}
      <div
        onPointerDown={handleBackgroundPointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={cn(
          "bg-dots relative flex-1 overflow-hidden select-none",
          drag?.kind === "pan"
            ? "cursor-grabbing"
            : tool === "pan"
              ? "cursor-grab"
              : "cursor-default"
        )}
      >
        <div
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
            transformOrigin: "0 0",
          }}
          className="absolute inset-0"
        >
          {screens.map((screen) => {
            const selected = screen.id === selectedScreenId;
            const isDraggingThis = drag?.kind === "screen" && drag.screenId === screen.id;

            return (
              <div
                key={screen.id}
                style={{ left: screen.x, top: screen.y }}
                onPointerDown={(e) => handleScreenPointerDown(e, screen)}
                className={cn(
                  "group/screen absolute w-[224px] touch-none",
                  isDraggingThis
                    ? "z-30 cursor-grabbing"
                    : tool === "select"
                      ? "z-10 cursor-grab"
                      : "z-10"
                )}
              >
                {/* Screen title & quick edit buttons */}
                <div className="mb-2 flex items-center justify-between gap-2 px-1">
                  {editingId === screen.id ? (
                    <input
                      autoFocus
                      value={draftName}
                      onPointerDown={(e) => e.stopPropagation()}
                      onChange={(e) => setDraftName(e.target.value)}
                      onBlur={() => commitRename(screen.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(screen.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="h-6 w-28 rounded-md border border-violet-300 bg-white px-1.5 text-xs font-medium outline-none"
                    />
                  ) : (
                    <span
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        startRename(screen);
                      }}
                      className={cn(
                        "truncate text-xs font-medium",
                        selected ? "text-violet-700" : "text-muted-foreground"
                      )}
                    >
                      {screen.name}
                    </span>
                  )}

                  <div
                    onPointerDown={(e) => e.stopPropagation()}
                    className="flex items-center gap-1 opacity-0 transition group-hover/screen:opacity-100"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        editingId === screen.id ? commitRename(screen.id) : startRename(screen)
                      }
                      aria-label={`Edit ${screen.name}`}
                      className="inline-flex size-6 items-center justify-center rounded-md bg-white text-muted-foreground shadow-2xs ring-1 ring-border hover:text-foreground"
                    >
                      {editingId === screen.id ? (
                        <Check className="size-3 text-emerald-600" />
                      ) : (
                        <Pencil className="size-3" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDuplicateScreen(screen.id)}
                      aria-label={`Duplicate ${screen.name}`}
                      className="inline-flex size-6 items-center justify-center rounded-md bg-white text-muted-foreground shadow-2xs ring-1 ring-border hover:text-foreground"
                    >
                      <Copy className="size-3" />
                    </button>
                  </div>
                </div>

                {/* Black iPhone bezel mockup */}
                <div
                  className={cn(
                    "flex h-[438px] flex-col overflow-hidden rounded-[34px] border-[5px] border-neutral-900 bg-white shadow-[0_18px_38px_-18px_rgba(16,24,40,0.28)] transition-all",
                    selected && "ring-4 ring-violet-500/25"
                  )}
                >
                  {/* Status bar + Dynamic Island */}
                  <div className="flex h-7 shrink-0 items-center justify-between px-4 pt-1.5 text-[9px] font-semibold text-neutral-800">
                    <span>9:41</span>
                    <span className="h-3.5 w-14 rounded-full bg-neutral-900" />
                    <span className="flex items-center gap-0.5">
                      <span className="size-1.5 rounded-full bg-neutral-800" />
                      <span className="size-1.5 rounded-full bg-neutral-800" />
                    </span>
                  </div>

                  {/* Clean skeleton screen content */}
                  <div className="flex flex-1 flex-col justify-between p-3.5">
                    <ScreenSkeleton variant={screen.variant} />

                    {/* Bottom tab bar indicator */}
                    <div className="flex items-center justify-around border-t border-neutral-100 pt-2.5">
                      {[0, 1, 2, 3].map((dot) => {
                        const activeDot =
                          (screen.variant === "home" && dot === 0) ||
                          (screen.variant === "explore" && dot === 1) ||
                          (screen.variant === "details" && dot === 0) ||
                          (screen.variant === "profile" && dot === 3);
                        return (
                          <span
                            key={dot}
                            className={cn(
                              "size-2.5 rounded-full",
                              activeDot ? "bg-violet-600" : "bg-neutral-200"
                            )}
                          />
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating bottom toolbar */}
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="absolute bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-2xl border border-border/80 bg-white/95 px-2 py-1.5 shadow-[0_8px_28px_-10px_rgba(16,24,40,0.16)] backdrop-blur"
        >
          <button
            type="button"
            onClick={() => setTool("select")}
            title="Select & drag screens"
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-xl transition",
              tool === "select"
                ? "bg-violet-100 text-violet-700"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <MousePointer2 className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setTool("pan")}
            title="Pan canvas"
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-xl transition",
              tool === "pan"
                ? "bg-violet-100 text-violet-700"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Hand className="size-3.5" />
          </button>

          <span className="mx-1 h-4 w-px bg-border" aria-hidden />

          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.08).toFixed(2))))}
            aria-label="Zoom out"
            className="inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <Minus className="size-3.5" />
          </button>
          <span className="w-11 text-center text-xs font-medium tabular-nums text-foreground/80">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.25, Number((z + 0.08).toFixed(2))))}
            aria-label="Zoom in"
            className="inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <Plus className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setZoom(0.62);
              setPan({ x: 8, y: 40 });
            }}
            title="Fit screens to view"
            aria-label="Fit screens to view"
            className="inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}

function ScreenSkeleton({ variant }: { variant: CanvasScreen["variant"] }) {
  if (variant === "home") {
    return (
      <div className="space-y-3">
        <div className="h-24 rounded-2xl bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
        <div className="grid grid-cols-2 gap-2.5">
          <div className="h-20 rounded-xl bg-violet-50/90" />
          <div className="h-20 rounded-xl bg-fuchsia-50/90" />
        </div>
        <div className="space-y-2 pt-1">
          <div className="h-2.5 w-2/3 rounded-full bg-neutral-200" />
          <div className="h-2 w-full rounded-full bg-neutral-100" />
          <div className="h-2 w-4/5 rounded-full bg-neutral-100" />
        </div>
      </div>
    );
  }

  if (variant === "explore") {
    return (
      <div className="space-y-3">
        <div className="h-8 rounded-full bg-neutral-100" />
        <div className="flex gap-1.5">
          <span className="h-4 w-11 rounded-full bg-violet-600" />
          <span className="h-4 w-11 rounded-full bg-neutral-100" />
          <span className="h-4 w-11 rounded-full bg-neutral-100" />
        </div>
        <div className="space-y-2.5 pt-1">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2.5">
              <span className="size-9 shrink-0 rounded-xl bg-violet-100/90" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2 w-3/4 rounded-full bg-neutral-200" />
                <div className="h-1.5 w-1/2 rounded-full bg-neutral-100" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === "details") {
    return (
      <div className="flex flex-1 flex-col justify-between pb-3">
        <div className="space-y-3">
          <div className="h-32 rounded-2xl bg-linear-to-br from-indigo-200/80 via-violet-200/80 to-fuchsia-200/80" />
          <div className="space-y-2">
            <div className="h-3 w-3/4 rounded-full bg-neutral-200" />
            <div className="h-2 w-full rounded-full bg-neutral-100" />
            <div className="h-2 w-5/6 rounded-full bg-neutral-100" />
            <div className="h-2 w-2/3 rounded-full bg-neutral-100" />
          </div>
        </div>
        <div className="h-9 rounded-full bg-violet-600" />
      </div>
    );
  }

  return (
    <div className="space-y-3.5 pt-2">
      <div className="flex flex-col items-center gap-2">
        <div className="size-14 rounded-full bg-linear-to-br from-indigo-400 to-fuchsia-400" />
        <div className="h-2.5 w-20 rounded-full bg-neutral-200" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="h-10 rounded-xl bg-neutral-100" />
        <div className="h-10 rounded-xl bg-neutral-100" />
      </div>
      <div className="space-y-2 pt-1">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-1.5 rounded-xl bg-neutral-50 p-2">
            <div className="h-2 w-1/2 rounded-full bg-neutral-200" />
            <div className="h-1.5 w-3/4 rounded-full bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

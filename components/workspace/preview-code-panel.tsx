"use client";

import * as React from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  FileCode2,
  FileJson,
  Folder,
  FolderOpen,
  RefreshCw,
  Smartphone,
  Sparkles,
} from "lucide-react";

import type {
  CanvasScreen,
  FileNode,
  WorkspaceProject,
} from "@/components/workspace/workspace-types";
import { cn } from "@/lib/utils";

function findFirstFile(nodes: FileNode[]): FileNode | null {
  for (const node of nodes) {
    if (node.type === "file") return node;
    if (node.children) {
      const found = findFirstFile(node.children);
      if (found) return found;
    }
  }
  return null;
}

export function PreviewCodePanel({
  project,
  selectedScreen,
  fileTree,
}: {
  project: WorkspaceProject;
  selectedScreen: CanvasScreen;
  fileTree: FileNode[];
}) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [copiedExpo, setCopiedExpo] = React.useState(false);
  const [copiedCode, setCopiedCode] = React.useState(false);
  const [activeFile, setActiveFile] = React.useState<FileNode | null>(() =>
    findFirstFile(fileTree)
  );
  const [openFolders, setOpenFolders] = React.useState<Record<string, boolean>>({
    app: true,
    "app/(tabs)": true,
    components: true,
  });

  const expoUrl = `exp://u.expo.dev/mightsee/${project.id.slice(0, 8)}`;

  function toggleFolder(path: string) {
    setOpenFolders((prev) => ({ ...prev, [path]: !prev[path] }));
  }

  function handleCopyExpo() {
    navigator.clipboard?.writeText(expoUrl).catch(() => {});
    setCopiedExpo(true);
    setTimeout(() => setCopiedExpo(false), 1800);
  }

  function handleCopyCode() {
    if (!activeFile?.content) return;
    navigator.clipboard?.writeText(activeFile.content).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  }

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      {/* Top tabs: App Preview & Code + Reload */}
      <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3">
        <div
          role="tablist"
          aria-label="App Preview and Code tabs"
          className="inline-flex items-center gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === "preview"}
            onClick={() => setTab("preview")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition",
              tab === "preview"
                ? "border border-border/80 bg-white text-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <Smartphone
              className={cn("size-3.5", tab === "preview" && "text-violet-600")}
            />
            App Preview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition",
              tab === "code"
                ? "border border-border/80 bg-white text-foreground shadow-2xs"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
          >
            <Code2 className={cn("size-3.5", tab === "code" && "text-violet-600")} />
            Code
          </button>
        </div>

        <button
          type="button"
          aria-label="Reload preview"
          title="Reload preview"
          className="inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <RefreshCw className="size-3.5" />
        </button>
      </div>

      {/* Tab Content */}
      {tab === "preview" ? (
        <div className="relative flex flex-1 flex-col items-center justify-between gap-5 overflow-y-auto bg-white p-5">
          {/* Soft radial lavender glow behind the phone */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-radial from-violet-200/45 via-purple-100/20 to-transparent"
          />

          {/* Centered iPhone preview frame */}
          <div className="relative z-10 mt-1 flex flex-col items-center">
            <div className="relative flex h-[410px] w-[212px] flex-col items-center justify-center overflow-hidden rounded-[40px] border-[7px] border-neutral-900 bg-white px-6 text-center shadow-[0_28px_60px_-20px_rgba(124,58,237,0.28)]">
              {/* Dynamic Island */}
              <span className="absolute top-2.5 h-4 w-16 rounded-full bg-neutral-900" />

              <span className="flex size-11 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                <Sparkles className="size-5" />
              </span>
              <h3 className="mt-4 text-sm font-bold leading-snug text-foreground">
                Your app preview will appear here
              </h3>
              <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                Once the agent builds your screens, you can tap through them live.
              </p>
              <span className="mt-4 rounded-full bg-muted/80 px-2.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                Selected: {selectedScreen.name}
              </span>
            </div>
          </div>

          {/* Test on your device (Expo Go QR Code) */}
          <div className="relative z-10 w-full rounded-2xl border border-border/80 bg-white p-4 shadow-[0_8px_28px_-14px_rgba(16,24,40,0.12)]">
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0 rounded-xl border border-border/80 bg-[#fafafc] p-2">
                <ExpoQrSvg seed={project.id} />
                <span className="absolute top-1/2 left-1/2 flex size-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-md bg-white shadow-2xs ring-1 ring-border">
                  <Sparkles className="size-3 text-violet-600" />
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <h4 className="text-[13px] font-bold text-foreground">
                  Test on your device
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  Scan the QR code with the{" "}
                  <strong className="font-semibold text-foreground">Expo Go</strong> app on
                  iOS or Android to run your app on a real phone.
                </p>

                <button
                  type="button"
                  onClick={handleCopyExpo}
                  title={`Copy ${expoUrl}`}
                  className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-muted/80 px-2.5 py-1 text-[10px] font-medium text-muted-foreground transition hover:bg-violet-50 hover:text-violet-700"
                >
                  <span className="size-1.5 rounded-full bg-muted-foreground/60" />
                  <span>
                    {copiedExpo ? "Copied Expo link" : "Available after your first build"}
                  </span>
                </button>
              </div>
            </div>

            {/* 1 / 2 / 3 quick steps */}
            <div className="mt-3.5 grid grid-cols-3 gap-2 border-t border-border/60 pt-3 text-center">
              {[
                { step: "1", label: "Install Expo Go" },
                { step: "2", label: "Scan QR code" },
                { step: "3", label: "Test live" },
              ].map((item) => (
                <div key={item.step} className="flex flex-col items-center gap-1">
                  <span className="flex size-5 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-foreground/80">
                    {item.step}
                  </span>
                  <span className="text-[10px] font-medium text-muted-foreground">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Code tab: File Explorer + Code Viewer */
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
          <div className="max-h-52 shrink-0 overflow-y-auto border-b border-border/70 bg-[#fafafc] p-2.5">
            <p className="mb-1.5 px-2 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
              Explorer
            </p>
            <FileTreeView
              nodes={fileTree}
              depth={0}
              activePath={activeFile?.path ?? null}
              openFolders={openFolders}
              onToggleFolder={toggleFolder}
              onSelectFile={setActiveFile}
            />
          </div>

          <div className="flex min-h-0 flex-1 flex-col bg-white">
            <div className="flex h-9 shrink-0 items-center justify-between border-b border-border/70 px-3">
              <span className="truncate font-mono text-[11px] font-medium text-foreground/80">
                {activeFile?.path ?? "Select a file"}
              </span>
              {activeFile?.content && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
                >
                  {copiedCode ? (
                    <>
                      <Check className="size-3 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="size-3" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="flex-1 overflow-auto p-3 font-mono text-[12px] leading-relaxed">
              {activeFile?.content ? (
                <pre className="m-0">
                  {activeFile.content.split("\n").map((line, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="w-6 shrink-0 select-none text-right text-muted-foreground/50">
                        {i + 1}
                      </span>
                      <code className="whitespace-pre text-foreground/90">
                        {line || " "}
                      </code>
                    </div>
                  ))}
                </pre>
              ) : (
                <p className="p-4 text-center text-xs text-muted-foreground">
                  Select a file from the explorer to inspect its code.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

function FileTreeView({
  nodes,
  depth,
  activePath,
  openFolders,
  onToggleFolder,
  onSelectFile,
}: {
  nodes: FileNode[];
  depth: number;
  activePath: string | null;
  openFolders: Record<string, boolean>;
  onToggleFolder: (path: string) => void;
  onSelectFile: (node: FileNode) => void;
}) {
  return (
    <ul className="space-y-0.5">
      {nodes.map((node) => {
        const isFolder = node.type === "folder";
        const isOpen = Boolean(openFolders[node.path]);
        const isActive = node.path === activePath;

        return (
          <li key={node.path}>
            <button
              type="button"
              onClick={() => (isFolder ? onToggleFolder(node.path) : onSelectFile(node))}
              style={{ paddingLeft: `${depth * 14 + 8}px` }}
              className={cn(
                "flex w-full items-center gap-1.5 rounded-lg py-1 pr-2 text-left text-xs transition",
                isActive
                  ? "bg-violet-50 font-semibold text-violet-700"
                  : "text-foreground/80 hover:bg-muted/70"
              )}
            >
              {isFolder ? (
                <>
                  {isOpen ? (
                    <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
                  ) : (
                    <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
                  )}
                  {isOpen ? (
                    <FolderOpen className="size-3.5 shrink-0 text-violet-500" />
                  ) : (
                    <Folder className="size-3.5 shrink-0 text-violet-500" />
                  )}
                </>
              ) : (
                <>
                  <span className="w-3.5 shrink-0" />
                  {node.name.endsWith(".json") ? (
                    <FileJson className="size-3.5 shrink-0 text-amber-500" />
                  ) : (
                    <FileCode2 className="size-3.5 shrink-0 text-sky-500" />
                  )}
                </>
              )}
              <span className="truncate">{node.name}</span>
            </button>

            {isFolder && isOpen && node.children && (
              <FileTreeView
                nodes={node.children}
                depth={depth + 1}
                activePath={activePath}
                openFolders={openFolders}
                onToggleFolder={onToggleFolder}
                onSelectFile={onSelectFile}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Deterministic placeholder QR SVG for the Expo Go device preview card. */
function ExpoQrSvg({ seed }: { seed: string }) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const cells: { x: number; y: number }[] = [];
  const inFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
  const inCenter = (x: number, y: number) => x >= 8 && x <= 12 && y >= 8 && y <= 12;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (inFinder(x, y) || inCenter(x, y)) continue;
      const bit = ((hash >>> ((x * 7 + y * 13) % 29)) ^ (x * 31 + y * 17)) & 1;
      if (bit === 1) cells.push({ x, y });
    }
  }

  const finders = [
    { x: 0, y: 0 },
    { x: size - 7, y: 0 },
    { x: 0, y: size - 7 },
  ];

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="size-[82px] text-neutral-500"
      role="img"
      aria-label="Expo Go QR Code"
    >
      {finders.map((f, i) => (
        <g key={i} transform={`translate(${f.x}, ${f.y})`}>
          <rect width="7" height="7" rx="1.2" fill="currentColor" />
          <rect x="1" y="1" width="5" height="5" rx="0.6" fill="white" />
          <rect x="2" y="2" width="3" height="3" rx="0.4" fill="currentColor" />
        </g>
      ))}
      {cells.map((c, i) => (
        <rect
          key={i}
          x={c.x}
          y={c.y}
          width="0.9"
          height="0.9"
          rx="0.2"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

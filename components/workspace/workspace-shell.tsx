"use client";

import * as React from "react";
import { Layers, MessageSquare, Smartphone } from "lucide-react";

import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { WorkspaceHeader } from "@/components/workspace/workspace-header";
import { ChatSidebar } from "@/components/workspace/chat-sidebar";
import { DesignCanvas } from "@/components/workspace/design-canvas";
import { PreviewCodePanel } from "@/components/workspace/preview-code-panel";
import {
  createDummyFileTree,
  createInitialScreens,
  type CanvasScreen,
  type WorkspaceAsset,
  type WorkspaceProject,
} from "@/components/workspace/workspace-types";
import { cn } from "@/lib/utils";

type MobilePane = "chat" | "canvas" | "preview";

export function WorkspaceShell({
  project,
  assets,
  credits,
}: {
  project: WorkspaceProject;
  assets: WorkspaceAsset[];
  credits: number;
}) {
  const [projectName, setProjectName] = React.useState(project.name);
  const [screens, setScreens] = React.useState<CanvasScreen[]>(() =>
    createInitialScreens()
  );
  const [selectedScreenId, setSelectedScreenId] = React.useState<string>(
    () => createInitialScreens()[0].id
  );
  const [mobilePane, setMobilePane] = React.useState<MobilePane>("canvas");

  const fileTree = React.useMemo(
    () => createDummyFileTree({ ...project, name: projectName }),
    [project, projectName]
  );

  const selectedScreen =
    screens.find((s) => s.id === selectedScreenId) ?? screens[0];

  function handleMoveScreen(id: string, x: number, y: number) {
    setScreens((prev) => prev.map((s) => (s.id === id ? { ...s, x, y } : s)));
  }

  function handleRenameScreen(id: string, name: string) {
    setScreens((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }

  function handleDuplicateScreen(id: string) {
    const source = screens.find((s) => s.id === id);
    if (!source) return;
    const copy: CanvasScreen = {
      ...source,
      id: `screen-${Date.now()}`,
      name: `${source.name} Copy`,
      x: source.x + 36,
      y: source.y + 36,
    };
    setScreens((prev) => [...prev, copy]);
    setSelectedScreenId(copy.id);
  }

  function handleAddScreen() {
    const index = screens.length + 1;
    const variants: CanvasScreen["variant"][] = ["home", "explore", "details", "profile"];
    const next: CanvasScreen = {
      id: `screen-${Date.now()}`,
      name: `Screen ${index}`,
      route: `/(tabs)/screen-${index}`,
      x: 36 + ((index - 1) % 4) * 260,
      y: 120 + Math.floor((index - 1) / 4) * 480,
      variant: variants[(index - 1) % variants.length],
    };
    setScreens((prev) => [...prev, next]);
    setSelectedScreenId(next.id);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[#fbfbfd]">
      <WorkspaceHeader
        project={project}
        projectName={projectName}
        onProjectNameChange={setProjectName}
        credits={credits}
      />

      {/* Mobile / tablet pane switcher */}
      <div className="flex shrink-0 items-center justify-center gap-1 border-b border-border/70 bg-white px-3 py-2 lg:hidden">
        {(
          [
            { id: "chat", label: "Chat", icon: MessageSquare },
            { id: "canvas", label: "Canvas", icon: Layers },
            { id: "preview", label: "Preview & Code", icon: Smartphone },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => setMobilePane(id)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition",
              mobilePane === id
                ? "bg-foreground text-background"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Desktop: Replit-style adjustable 3-column layout */}
      <div className="hidden min-h-0 flex-1 overflow-hidden lg:flex">
        <ResizablePanelGroup
          orientation="horizontal"
          id="mightsee-workspace-layout"
          className="h-full w-full"
        >
          <ResizablePanel
            id="agent-panel"
            defaultSize="24%"
            minSize="18%"
            maxSize="42%"
            className="min-w-0"
          >
            <ChatSidebar
              project={project}
              assets={assets}
              selectedScreenName={selectedScreen.name}
            />
          </ResizablePanel>

          <ResizableHandle
            withHandle
            className="w-1 bg-border/70 transition-colors hover:bg-violet-400/80 active:bg-violet-500 [&>div]:h-8 [&>div]:w-1 [&>div]:bg-muted-foreground/30 hover:[&>div]:bg-white"
          />

          <ResizablePanel
            id="canvas-panel"
            defaultSize="46%"
            minSize="24%"
            className="min-w-0"
          >
            <DesignCanvas
              screens={screens}
              selectedScreenId={selectedScreen.id}
              onSelectScreen={setSelectedScreenId}
              onMoveScreen={handleMoveScreen}
              onRenameScreen={handleRenameScreen}
              onDuplicateScreen={handleDuplicateScreen}
              onAddScreen={handleAddScreen}
            />
          </ResizablePanel>

          <ResizableHandle
            withHandle
            className="w-1 bg-border/70 transition-colors hover:bg-violet-400/80 active:bg-violet-500 [&>div]:h-8 [&>div]:w-1 [&>div]:bg-muted-foreground/30 hover:[&>div]:bg-white"
          />

          <ResizablePanel
            id="preview-panel"
            defaultSize="30%"
            minSize="22%"
            maxSize="50%"
            className="min-w-0"
          >
            <PreviewCodePanel
              project={project}
              selectedScreen={selectedScreen}
              fileTree={fileTree}
            />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile / tablet single-pane view */}
      <div className="flex min-h-0 flex-1 overflow-hidden lg:hidden">
        {mobilePane === "chat" && (
          <ChatSidebar
            project={project}
            assets={assets}
            selectedScreenName={selectedScreen.name}
          />
        )}
        {mobilePane === "canvas" && (
          <DesignCanvas
            screens={screens}
            selectedScreenId={selectedScreen.id}
            onSelectScreen={setSelectedScreenId}
            onMoveScreen={handleMoveScreen}
            onRenameScreen={handleRenameScreen}
            onDuplicateScreen={handleDuplicateScreen}
            onAddScreen={handleAddScreen}
          />
        )}
        {mobilePane === "preview" && (
          <PreviewCodePanel
            project={project}
            selectedScreen={selectedScreen}
            fileTree={fileTree}
          />
        )}
      </div>
    </div>
  );
}

"use client";

import * as React from "react";
import { ArrowUp, FileText, Paperclip, Sparkles } from "lucide-react";

import type {
  WorkspaceAsset,
  WorkspaceProject,
} from "@/components/workspace/workspace-types";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  assets?: WorkspaceAsset[];
};

export function ChatSidebar({
  project,
  assets,
  selectedScreenName,
}: {
  project: WorkspaceProject;
  assets: WorkspaceAsset[];
  selectedScreenName: string;
}) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(() => [
    {
      id: "msg-initial-prompt",
      role: "user",
      content: project.prompt,
      assets,
    },
    {
      id: "msg-initial-reply",
      role: "assistant",
      content:
        "Thanks! I'm reviewing your idea. Next, I'll plan the screens for your app and show them on the canvas so you can pick what to build.",
    },
  ]);
  const [input, setInput] = React.useState("");
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length]);

  function handleSend() {
    const content = input.trim();
    if (!content) return;

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", content },
      {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: `Got it! I've noted your update for the ${selectedScreenName} screen. Once the AI builder is connected, I'll apply this directly to your canvas and code.`,
      },
    ]);
    setInput("");
  }

  return (
    <aside className="flex h-full w-full flex-col bg-white">
      {/* Header */}
      <div className="flex h-12 shrink-0 items-center gap-2.5 border-b border-border/60 px-4">
        <span className="flex size-6 items-center justify-center rounded-lg bg-linear-to-br from-violet-600 to-purple-600 text-white shadow-2xs">
          <Sparkles className="size-3.5" />
        </span>
        <span className="text-[13px] font-bold tracking-tight text-foreground">
          MightSee Agent
        </span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-5">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          if (isUser) {
            return (
              <div key={msg.id} className="flex flex-col items-end gap-2">
                <div className="max-w-[88%] rounded-2xl rounded-br-md bg-linear-to-br from-violet-600 to-purple-600 px-4 py-3 text-[13px] leading-relaxed text-white shadow-[0_8px_20px_-10px_rgba(124,58,237,0.65)]">
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {msg.assets && msg.assets.length > 0 && (
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {msg.assets.map((asset) => {
                      const isImage = asset.contentType.startsWith("image/");
                      return (
                        <a
                          key={asset.id}
                          href={asset.url ?? "#"}
                          target={asset.url ? "_blank" : undefined}
                          rel={asset.url ? "noreferrer" : undefined}
                          className="flex items-center gap-1.5 overflow-hidden rounded-xl border border-border bg-white py-1 pr-2.5 pl-1.5 text-[11px] font-medium text-foreground/80 shadow-2xs transition hover:border-violet-300"
                        >
                          {isImage && asset.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={asset.url}
                              alt={asset.fileName}
                              className="size-6 rounded-md object-cover"
                            />
                          ) : (
                            <span className="flex size-6 items-center justify-center rounded-md bg-violet-50 text-violet-600">
                              <FileText className="size-3.5" />
                            </span>
                          )}
                          <span className="max-w-[120px] truncate">{asset.fileName}</span>
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <div key={msg.id} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <Sparkles className="size-3.5" />
              </span>
              <p className="text-[13px] leading-relaxed text-foreground/85 whitespace-pre-wrap">
                {msg.content}
              </p>
            </div>
          );
        })}
      </div>

      {/* Bottom prompt box */}
      <div className="shrink-0 p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="rounded-2xl border border-border/90 bg-white p-2.5 shadow-[0_6px_24px_-12px_rgba(16,24,40,0.12)] transition focus-within:border-violet-300 focus-within:ring-3 focus-within:ring-violet-100"
        >
          <textarea
            value={input}
            rows={2}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="Describe a change or new screen…"
            className="block w-full resize-none bg-transparent px-1.5 py-1 text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70"
          />
          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              aria-label="Attach reference file"
              className="inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
            >
              <Paperclip className="size-4" />
            </button>
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className={cn(
                "inline-flex size-8 items-center justify-center rounded-full transition",
                input.trim()
                  ? "bg-linear-to-br from-violet-600 to-purple-600 text-white shadow-sm hover:opacity-90"
                  : "cursor-not-allowed bg-violet-100 text-violet-400"
              )}
            >
              <ArrowUp className="size-4" strokeWidth={2.5} />
            </button>
          </div>
        </form>
      </div>
    </aside>
  );
}

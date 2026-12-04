"use client";

import * as React from "react";
import {
  AlertCircle,
  ArrowUp,
  FileCode2,
  FileImage,
  FileText,
  File as FileIcon,
  Loader2,
  Paperclip,
  Smartphone,
  UploadCloud,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type PromptAttachment = {
  id: string;
  file: File;
  /** Object URL for image previews */
  previewUrl?: string;
};

const MAX_FILES = 6;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPT = "image/*,.pdf,.txt,.md,.json,.csv,.fig,.sketch,.zip";

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileIconFor(file: File) {
  if (file.type.startsWith("image/")) return FileImage;
  if (/\.(json|js|ts|tsx|jsx|html|css)$/i.test(file.name)) return FileCode2;
  if (file.type.startsWith("text/") || /\.(md|pdf|csv)$/i.test(file.name)) return FileText;
  return FileIcon;
}

export function PromptBox({
  value,
  onChange,
  onSubmit,
  textareaRef,
  submitting = false,
  statusMessage = null,
  errorMessage = null,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (payload: { prompt: string; attachments: PromptAttachment[] }) => void;
  textareaRef?: React.RefObject<HTMLTextAreaElement | null>;
  submitting?: boolean;
  statusMessage?: string | null;
  errorMessage?: string | null;
}) {
  const [attachments, setAttachments] = React.useState<PromptAttachment[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const [notice, setNotice] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const localRef = React.useRef<HTMLTextAreaElement>(null);
  const ref = textareaRef ?? localRef;
  const dragDepth = React.useRef(0);

  const canSend = value.trim().length > 0 && !submitting;

  // Auto-grow textarea
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 280)}px`;
  }, [value, ref]);

  // Revoke object URLs on unmount (ref mirrors `attachments` and is updated alongside it)
  const attachmentsRef = React.useRef<PromptAttachment[]>([]);
  React.useEffect(
    () => () => {
      attachmentsRef.current.forEach((a) => a.previewUrl && URL.revokeObjectURL(a.previewUrl));
    },
    []
  );

  // Auto-dismiss notices
  React.useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const addFiles = React.useCallback((files: FileList | File[]) => {
    const incoming = Array.from(files);
    if (!incoming.length) return;

    const room = Math.max(MAX_FILES - attachmentsRef.current.length, 0);
    const tooBig = incoming.filter((f) => f.size > MAX_FILE_SIZE);
    const valid = incoming.filter((f) => f.size <= MAX_FILE_SIZE);

    if (tooBig.length) setNotice(`${tooBig[0].name} is larger than 10 MB.`);
    else if (valid.length > room) setNotice(`You can attach up to ${MAX_FILES} files.`);

    const next = valid.slice(0, room).map<PromptAttachment>((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
      file,
      previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    }));
    if (next.length) {
      attachmentsRef.current = [...attachmentsRef.current, ...next];
      setAttachments(attachmentsRef.current);
    }
  }, []);

  function removeAttachment(id: string) {
    const target = attachmentsRef.current.find((a) => a.id === id);
    if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl);
    attachmentsRef.current = attachmentsRef.current.filter((a) => a.id !== id);
    setAttachments(attachmentsRef.current);
  }

  function submit() {
    if (!canSend) return;
    onSubmit({ prompt: value.trim(), attachments });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  function handlePaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const files = Array.from(e.clipboardData.files);
    if (files.length) {
      e.preventDefault();
      addFiles(files);
    }
  }

  return (
    <div className="relative w-full">
      {/* Soft glow behind the card */}
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-6 -inset-y-4 -z-10 rounded-[40px] bg-linear-to-r from-violet-200/50 via-sky-200/40 to-fuchsia-200/50 opacity-70 blur-3xl"
      />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        onDragEnter={(e) => {
          if (!e.dataTransfer.types.includes("Files")) return;
          e.preventDefault();
          dragDepth.current += 1;
          setIsDragging(true);
        }}
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) e.preventDefault();
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setIsDragging(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          dragDepth.current = 0;
          setIsDragging(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "group/prompt relative rounded-[28px] border bg-white p-2 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_12px_40px_-12px_rgba(16,24,40,0.12)] transition-all duration-200",
          "focus-within:border-violet-300 focus-within:shadow-[0_1px_2px_rgba(16,24,40,0.04),0_16px_48px_-12px_rgba(124,58,237,0.22)]",
          isDragging ? "border-violet-400 ring-4 ring-violet-100" : "border-border"
        )}
      >
        {/* Attachment previews */}
        {attachments.length > 0 && (
          <ul className="no-scrollbar flex gap-2.5 overflow-x-auto px-2 pt-2 pb-1">
            {attachments.map((a) => (
              <AttachmentChip key={a.id} attachment={a} onRemove={() => removeAttachment(a.id)} />
            ))}
          </ul>
        )}

        <label htmlFor="prompt" className="sr-only">
          Describe the app you want to build
        </label>
        <textarea
          id="prompt"
          ref={ref}
          value={value}
          rows={3}
          disabled={submitting}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="Describe your app idea… e.g. “A habit tracker with streaks, reminders and a calming design”"
          className="block min-h-[96px] w-full resize-none bg-transparent px-4 pt-3 pb-2 text-[15px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground/70 disabled:opacity-60 sm:text-base"
        />

        {/* Toolbar */}
        <div className="flex items-center justify-between gap-2 px-2 pb-1">
          <div className="flex items-center gap-1.5">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                if (e.target.files) addFiles(e.target.files);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting || attachments.length >= MAX_FILES}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-white px-3 text-[13px] font-medium text-foreground/75 transition hover:border-foreground/20 hover:bg-muted/60 hover:text-foreground disabled:opacity-50"
              aria-label="Attach files"
            >
              <Paperclip className="size-4" />
              <span className="hidden sm:inline">Attach</span>
              {attachments.length > 0 && (
                <span className="rounded-full bg-violet-100 px-1.5 text-[11px] font-semibold text-violet-700">
                  {attachments.length}
                </span>
              )}
            </button>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted/70 px-3 text-[13px] font-medium text-foreground/70">
              <Smartphone className="size-4" />
              iOS &amp; Android
            </span>
          </div>

          <div className="flex items-center gap-3">
            {statusMessage ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-violet-700">
                <Loader2 className="size-3.5 animate-spin" />
                {statusMessage}
              </span>
            ) : (
              <span className="hidden text-xs text-muted-foreground sm:inline">
                <kbd className="font-sans">Shift</kbd> + <kbd className="font-sans">Enter</kbd> for new line
              </span>
            )}
            <button
              type="submit"
              disabled={!canSend}
              aria-label={submitting ? "Creating project" : "Send prompt"}
              className={cn(
                "inline-flex size-10 items-center justify-center rounded-full transition-all duration-200",
                submitting
                  ? "cursor-wait bg-violet-600 text-white shadow-md"
                  : canSend
                    ? "bg-foreground text-background shadow-md hover:scale-105 hover:bg-foreground/90 active:scale-95"
                    : "cursor-not-allowed bg-muted text-muted-foreground"
              )}
            >
              {submitting ? (
                <Loader2 className="size-[18px] animate-spin" />
              ) : (
                <ArrowUp className="size-[18px]" strokeWidth={2.5} />
              )}
            </button>
          </div>
        </div>

        {/* Drop overlay */}
        {isDragging && (
          <div className="pointer-events-none absolute inset-1.5 flex flex-col items-center justify-center gap-2 rounded-[24px] border-2 border-dashed border-violet-300 bg-violet-50/90 text-violet-700 backdrop-blur-sm animate-in fade-in-0">
            <UploadCloud className="size-7" />
            <p className="text-sm font-semibold">Drop files to attach</p>
            <p className="text-xs text-violet-600/80">Images, PDFs, docs or designs · up to 10 MB</p>
          </div>
        )}
      </form>

      {errorMessage && (
        <div
          role="alert"
          className="mt-3 flex items-center justify-center gap-2 rounded-2xl border border-destructive/20 bg-destructive/8 px-4 py-2.5 text-sm text-destructive animate-in fade-in-0"
        >
          <AlertCircle className="size-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {notice && (
        <p
          role="status"
          className="absolute -bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-foreground px-3 py-1.5 text-xs font-medium whitespace-nowrap text-background shadow-lg animate-in fade-in-0 slide-in-from-top-1"
        >
          {notice}
        </p>
      )}
    </div>
  );
}

function AttachmentChip({
  attachment,
  onRemove,
}: {
  attachment: PromptAttachment;
  onRemove: () => void;
}) {
  const { file, previewUrl } = attachment;
  const Icon = fileIconFor(file);
  const ext = file.name.includes(".") ? file.name.split(".").pop()!.toUpperCase() : "FILE";

  return (
    <li className="group/chip relative shrink-0 animate-in fade-in-0 zoom-in-95">
      {previewUrl ? (
        <div className="relative size-16 overflow-hidden rounded-2xl border border-border bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt={file.name} className="size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/50 to-transparent px-1.5 pt-3 pb-1">
            <p className="truncate text-[10px] font-medium text-white">{formatBytes(file.size)}</p>
          </div>
        </div>
      ) : (
        <div className="flex h-16 w-52 items-center gap-3 rounded-2xl border border-border bg-muted/40 pr-3 pl-2">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white text-violet-600 shadow-xs ring-1 ring-border">
            <Icon className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-medium text-foreground" title={file.name}>
              {file.name}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {ext} · {formatBytes(file.size)}
            </p>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${file.name}`}
        className="absolute -top-1.5 -right-1.5 inline-flex size-5 items-center justify-center rounded-full bg-foreground text-background shadow-md ring-2 ring-white transition hover:scale-110 sm:opacity-0 sm:group-hover/chip:opacity-100 sm:focus-visible:opacity-100"
      >
        <X className="size-3" strokeWidth={3} />
      </button>
    </li>
  );
}

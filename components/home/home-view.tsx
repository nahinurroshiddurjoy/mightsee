"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { SiteHeader } from "@/components/home/site-header";
import { SignInDialog, type AuthDialogMode } from "@/components/home/sign-in-dialog";
import { PromptBox, type PromptAttachment } from "@/components/home/prompt-box";
import { SuggestionChips } from "@/components/home/suggestion-chips";
import { CommunitySection, MyProjectsSection } from "@/components/home/app-sections";
import type { AuthUser } from "@/lib/auth-client";
import { sampleProjects, type Project } from "@/lib/placeholder-data";

type PendingSubmission = {
  prompt: string;
  attachments: PromptAttachment[];
};

function projectFromPrompt(prompt: string): Project {
  const words = prompt
    .replace(/^(build|create|design|make)\s+(me\s+)?(an?\s+)?/i, "")
    .split(/\s+/)
    .slice(0, 3)
    .join(" ")
    .replace(/[^\w\s-]/g, "");
  const name = words ? words.charAt(0).toUpperCase() + words.slice(1) : "Untitled app";

  return {
    id: `p-${Date.now()}`,
    name,
    description: prompt,
    category: "New",
    author: "You",
    likes: 0,
    remixes: 0,
    icon: Sparkles,
    gradient: "from-violet-100 via-fuchsia-50 to-sky-50",
    accent: "bg-violet-500",
    status: "generating",
    updatedAt: "just now",
  };
}

const PENDING_PROMPT_STORAGE_KEY = "mightsee_pending_prompt";

export function HomeView() {
  const { user, isPending, socialError, clearSocialError, setUser, signOut } = useAuth();

  const [prompt, setPrompt] = React.useState("");
  const [authDialogOpen, setAuthDialogOpen] = React.useState(false);
  const [authDialogMode, setAuthDialogMode] = React.useState<AuthDialogMode>("sign-in");
  const [projects, setProjects] = React.useState<Project[]>(sampleProjects);
  const [pendingSubmission, setPendingSubmission] = React.useState<PendingSubmission | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const startProject = React.useCallback((submission: PendingSubmission) => {
    // TODO: send submission.prompt + submission.attachments to the AI agent backend.
    setProjects((prev) => [projectFromPrompt(submission.prompt), ...prev]);
    setPrompt("");
    requestAnimationFrame(() =>
      document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })
    );
  }, []);

  // Resume a pending prompt after returning from Google/GitHub OAuth redirect.
  React.useEffect(() => {
    if (isPending || typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(PENDING_PROMPT_STORAGE_KEY);
    if (!saved) return;

    if (user) {
      window.sessionStorage.removeItem(PENDING_PROMPT_STORAGE_KEY);
      startProject({ prompt: saved, attachments: [] });
    } else if (socialError) {
      // Restore the typed prompt if social sign-in failed or was cancelled.
      window.sessionStorage.removeItem(PENDING_PROMPT_STORAGE_KEY);
      setPrompt(saved);
    }
  }, [isPending, user, socialError, startProject]);

  // If OAuth returned an error in the URL fragment, open the dialog to show it.
  React.useEffect(() => {
    if (socialError) {
      setAuthDialogMode("sign-in");
      setAuthDialogOpen(true);
    }
  }, [socialError]);

  function openAuthDialog(mode: AuthDialogMode) {
    setAuthDialogMode(mode);
    setAuthDialogOpen(true);
  }

  function handleSubmit(payload: PendingSubmission) {
    if (!user) {
      setPendingSubmission(payload);
      openAuthDialog("sign-in");
      return;
    }
    startProject(payload);
  }

  function handleBeforeSocialRedirect() {
    const toSave = pendingSubmission?.prompt || prompt.trim();
    if (toSave && typeof window !== "undefined") {
      window.sessionStorage.setItem(PENDING_PROMPT_STORAGE_KEY, toSave);
    }
  }

  function handleAuthenticated(authenticatedUser: AuthUser) {
    setUser(authenticatedUser);
    if (typeof window !== "undefined") {
      window.sessionStorage.removeItem(PENDING_PROMPT_STORAGE_KEY);
    }
    if (pendingSubmission) {
      const submission = pendingSubmission;
      setPendingSubmission(null);
      startProject(submission);
    }
  }

  function handleDialogOpenChange(open: boolean) {
    setAuthDialogOpen(open);
    if (!open) {
      clearSocialError();
      if (!user) {
        // Keep prompt text in the box, just cancel the auto-submit trigger.
        setPendingSubmission(null);
      }
    }
  }

  function focusPrompt(text?: string) {
    if (text !== undefined) setPrompt(text);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-[#fbfbfd]">
      {/* Background decoration */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[720px]">
        <div className="bg-dots absolute inset-0 mask-[radial-gradient(ellipse_at_top,black_30%,transparent_70%)]" />
        <div className="absolute top-[-180px] left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-linear-to-r from-violet-200/60 via-sky-100/60 to-fuchsia-200/50 blur-3xl" />
      </div>

      <SiteHeader
        user={user}
        isPending={isPending}
        onSignIn={() => openAuthDialog("sign-in")}
        onSignUp={() => openAuthDialog("sign-up")}
        onSignOut={signOut}
      />

      <main className="relative">
        {/* Hero */}
        <section className="mx-auto flex max-w-3xl flex-col items-center px-4 pt-14 pb-16 text-center sm:px-6 sm:pt-20 sm:pb-20">
          <a
            href="#explore"
            className="group mb-7 inline-flex items-center gap-2 rounded-full border border-border/80 bg-white/80 py-1 pr-3 pl-1 text-xs font-medium text-foreground/75 shadow-xs backdrop-blur transition hover:border-violet-200 animate-in fade-in-0 slide-in-from-bottom-2 duration-500"
          >
            <span className="rounded-full bg-linear-to-r from-violet-500 to-indigo-500 px-2 py-0.5 text-[10px] font-semibold text-white">
              New
            </span>
            AI agent that ships native iOS &amp; Android apps
            <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
          </a>

          <h1 className="text-[40px] leading-[1.05] font-extrabold tracking-[-0.035em] text-balance sm:text-6xl animate-in fade-in-0 slide-in-from-bottom-3 duration-700">
            Turn your ideas into{" "}
            <span className="bg-linear-to-r from-violet-600 via-indigo-500 to-sky-500 bg-clip-text text-transparent">
              mobile apps
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-pretty text-muted-foreground sm:text-lg animate-in fade-in-0 slide-in-from-bottom-3 duration-700">
            Describe what you want to build. MightSee designs, codes and previews a
            production-ready app — in minutes, not months.
          </p>

          <div className="mt-10 w-full animate-in fade-in-0 slide-in-from-bottom-4 duration-700">
            <PromptBox
              value={prompt}
              onChange={setPrompt}
              onSubmit={handleSubmit}
              textareaRef={textareaRef}
            />
          </div>

          <div className="mt-8 w-full animate-in fade-in-0 duration-1000">
            <p className="mb-3 text-xs font-medium text-muted-foreground">Try one of these</p>
            <SuggestionChips onSelect={(p) => focusPrompt(p)} />
          </div>
        </section>

        {/* Projects / Community */}
        <div className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          {isPending ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-72 animate-pulse rounded-3xl bg-muted/70" />
              ))}
            </div>
          ) : user ? (
            <MyProjectsSection
              projects={projects}
              userName={user.name}
              onNewProject={() => focusPrompt()}
            />
          ) : (
            <CommunitySection />
          )}
        </div>
      </main>

      <footer className="border-t border-border/70 bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
          <p>© {new Date().getFullYear()} MightSee. All rights reserved.</p>
          <div className="flex gap-5">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </div>
        </div>
      </footer>

      <SignInDialog
        open={authDialogOpen}
        onOpenChange={handleDialogOpenChange}
        defaultMode={authDialogMode}
        promptPending={Boolean(pendingSubmission)}
        externalError={socialError}
        onClearExternalError={clearSocialError}
        onBeforeSocialRedirect={handleBeforeSocialRedirect}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}

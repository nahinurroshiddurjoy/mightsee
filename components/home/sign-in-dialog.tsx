"use client";

import * as React from "react";
import {
  AlertCircle,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sparkles,
  User as UserIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/home/logo";
import { authClient, type AuthUser } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export type AuthDialogMode = "sign-in" | "sign-up";
export type SocialProvider = "google" | "github";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function SignInDialog({
  open,
  onOpenChange,
  defaultMode = "sign-in",
  promptPending = false,
  externalError = null,
  onClearExternalError,
  onBeforeSocialRedirect,
  onAuthenticated,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: AuthDialogMode;
  promptPending?: boolean;
  externalError?: string | null;
  onClearExternalError?: () => void;
  onBeforeSocialRedirect?: () => void;
  onAuthenticated: (user: AuthUser) => void;
}) {
  const [mode, setMode] = React.useState<AuthDialogMode>(defaultMode);
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<{
    name?: string;
    email?: string;
    password?: string;
  }>({});
  const [loading, setLoading] = React.useState(false);
  const [socialLoading, setSocialLoading] = React.useState<SocialProvider | null>(null);

  const busy = loading || socialLoading !== null;

  React.useEffect(() => {
    if (open) {
      setMode(defaultMode);
      setError(externalError ?? null);
      setFieldErrors({});
      setSocialLoading(null);
    } else {
      setError(null);
      setFieldErrors({});
      setPassword("");
      setShowPassword(false);
      setSocialLoading(null);
    }
  }, [open, defaultMode, externalError]);

  const isSignUp = mode === "sign-up";

  function switchMode(next: AuthDialogMode) {
    setMode(next);
    setError(null);
    onClearExternalError?.();
    setFieldErrors({});
  }

  function handleSocialSignIn(provider: SocialProvider) {
    setError(null);
    onClearExternalError?.();
    setSocialLoading(provider);
    onBeforeSocialRedirect?.();
    window.location.href = authClient.getSocialSignInUrl(provider);
  }

  function validate(): boolean {
    const next: { name?: string; email?: string; password?: string } = {};
    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    if (isSignUp && trimmedName.length < 2) {
      next.name = "Please enter your name (at least 2 characters).";
    }
    if (!EMAIL_RE.test(trimmedEmail)) {
      next.email = "Please enter a valid email address.";
    }
    if (isSignUp ? password.length < 8 : password.length === 0) {
      next.password = isSignUp
        ? "Password must be at least 8 characters."
        : "Please enter your password.";
    }

    setFieldErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    onClearExternalError?.();
    if (!validate()) return;

    setLoading(true);
    try {
      const result = isSignUp
        ? await authClient.signUp({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
          })
        : await authClient.signIn({
            email: email.trim().toLowerCase(),
            password,
          });

      if (result.error || !result.user) {
        setError(result.error ?? "Authentication failed. Please try again.");
        return;
      }

      onAuthenticated(result.user);
      onOpenChange(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 rounded-3xl p-7 sm:max-w-[430px]">
        <DialogHeader className="items-center gap-2.5 text-center">
          <Logo className="size-11" />
          <DialogTitle className="text-xl font-semibold tracking-tight">
            {isSignUp ? "Create your MightSee account" : "Welcome back"}
          </DialogTitle>
          <DialogDescription>
            {promptPending
              ? "Sign in or create an account to generate your mobile app. Your prompt is saved."
              : isSignUp
                ? "Start turning your ideas into mobile apps in minutes."
                : "Sign in to continue building with MightSee."}
          </DialogDescription>
        </DialogHeader>

        {/* Mode toggle */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 rounded-xl bg-muted/80 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isSignUp}
            onClick={() => switchMode("sign-in")}
            disabled={busy}
            className={cn(
              "h-9 rounded-lg text-sm font-medium transition-all",
              !isSignUp
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isSignUp}
            onClick={() => switchMode("sign-up")}
            disabled={busy}
            className={cn(
              "h-9 rounded-lg text-sm font-medium transition-all",
              isSignUp
                ? "bg-white text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            Sign up
          </button>
        </div>

        {isSignUp && (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-violet-200/80 bg-violet-50/70 px-3 py-2 text-xs font-medium text-violet-700">
            <Sparkles className="size-3.5 shrink-0" />
            <span>New accounts start with 100 free credits</span>
          </div>
        )}

        {/* Social sign-in buttons */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSocialSignIn("google")}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 text-sm font-medium text-foreground shadow-xs transition hover:bg-muted/60 disabled:opacity-60"
          >
            {socialLoading === "google" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <GoogleIcon className="size-4" />
            )}
            Google
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => handleSocialSignIn("github")}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 text-sm font-medium text-foreground shadow-xs transition hover:bg-muted/60 disabled:opacity-60"
          >
            {socialLoading === "github" ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <GitHubIcon className="size-4" />
            )}
            GitHub
          </button>
        </div>

        <div className="relative flex items-center">
          <div className="grow border-t border-border" />
          <span className="mx-3 shrink-0 text-xs text-muted-foreground">
            or continue with email
          </span>
          <div className="grow border-t border-border" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="grid gap-4">
          {isSignUp && (
            <Field
              id="auth-name"
              label="Full name"
              icon={UserIcon}
              error={fieldErrors.name}
            >
              <Input
                id="auth-name"
                autoComplete="name"
                placeholder="Jane Cooper"
                disabled={busy}
                aria-invalid={Boolean(fieldErrors.name)}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((f) => ({ ...f, name: undefined }));
                }}
                className="h-11 rounded-xl pl-10"
              />
            </Field>
          )}

          <Field
            id="auth-email"
            label="Email"
            icon={Mail}
            error={fieldErrors.email}
          >
            <Input
              id="auth-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              disabled={busy}
              aria-invalid={Boolean(fieldErrors.email)}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((f) => ({ ...f, email: undefined }));
              }}
              className="h-11 rounded-xl pl-10"
            />
          </Field>

          <Field
            id="auth-password"
            label="Password"
            icon={Lock}
            error={fieldErrors.password}
          >
            <Input
              id="auth-password"
              type={showPassword ? "text" : "password"}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
              disabled={busy}
              aria-invalid={Boolean(fieldErrors.password)}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) setFieldErrors((f) => ({ ...f, password: undefined }));
              }}
              className="h-11 rounded-xl pr-10 pl-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </Field>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/20 bg-destructive/8 px-3 py-2.5 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background transition hover:bg-foreground/85 disabled:opacity-60"
          >
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading
              ? isSignUp
                ? "Creating account…"
                : "Signing in…"
              : isSignUp
                ? "Create account"
                : "Sign in"}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? "Already have an account?" : "New to MightSee?"}{" "}
          <button
            type="button"
            disabled={busy}
            onClick={() => switchMode(isSignUp ? "sign-in" : "sign-up")}
            className="font-semibold text-foreground underline-offset-4 hover:underline"
          >
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      </DialogContent>
    </Dialog>
  );
}

function Field({
  id,
  label,
  icon: Icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="text-[13px] text-foreground/80">
        {label}
      </Label>
      <div className="relative">
        <Icon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        {children}
      </div>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden fill="currentColor" className={className}>
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.06 11.06 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

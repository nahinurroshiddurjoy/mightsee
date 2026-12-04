"use client";

import * as React from "react";
import Link from "next/link";
import {
  ChevronDown,
  Coins,
  FolderKanban,
  LogOut,
  Menu,
  Settings,
  Sparkles,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/home/logo";
import type { AuthUser } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Explore", href: "#explore" },
  { label: "Templates", href: "#templates" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "#docs" },
];

export function SiteHeader({
  user,
  isPending,
  onSignIn,
  onSignUp,
  onSignOut,
}: {
  user: AuthUser | null;
  isPending: boolean;
  onSignIn: () => void;
  onSignUp: () => void;
  onSignOut: () => void;
}) {
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        scrolled
          ? "border-b border-border/60 bg-white/75 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5" aria-label="MightSee home">
          <Logo />
          <span className="text-[17px] font-bold tracking-tight">MightSee</span>
          <span className="hidden rounded-full border border-violet-200 bg-violet-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-violet-600 uppercase sm:inline-block">
            Beta
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 rounded-full border border-border/70 bg-white/70 p-1 shadow-xs backdrop-blur md:flex">
          {navItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="rounded-full px-4 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {isPending ? (
            <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <span
                title="Available credits"
                className="hidden h-9 items-center gap-1.5 rounded-full border border-violet-200/80 bg-violet-50/80 px-3 text-xs font-semibold text-violet-700 sm:inline-flex"
              >
                <Coins className="size-3.5" />
                {user.credits.toLocaleString()} credits
              </span>
              <UserMenu user={user} onSignOut={onSignOut} />
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground sm:px-4"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={onSignUp}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background shadow-sm transition hover:bg-foreground/85"
              >
                Sign up
              </button>
            </>
          )}

          {/* Mobile nav */}
          <DropdownMenu>
            <DropdownMenuTrigger
              aria-label="Open menu"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-white text-foreground/80 transition hover:bg-muted md:hidden"
            >
              <Menu className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl p-1.5">
              {navItems.map((item) => (
                <DropdownMenuItem
                  key={item.label}
                  className="rounded-lg px-2.5 py-2"
                  render={<a href={item.href} />}
                >
                  {item.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

function UserMenu({ user, onSignOut }: { user: AuthUser; onSignOut: () => void }) {
  const displayName = user.name || user.email?.split("@")[0] || "Account";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="group inline-flex h-9 items-center gap-2 rounded-full border border-border bg-white py-1 pr-2.5 pl-1 text-sm font-medium shadow-xs transition hover:bg-muted/60">
        {user.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.image} alt="" className="size-7 rounded-full object-cover" />
        ) : (
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-linear-to-br from-violet-500 to-sky-400 text-[11px] font-bold text-white">
            {initials}
          </span>
        )}
        <span className="hidden max-w-28 truncate sm:inline">{displayName}</span>
        <ChevronDown className="size-3.5 text-muted-foreground transition group-data-popup-open:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 rounded-xl p-1.5">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="px-2.5 py-2">
            <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
            {user.email && (
              <p className="truncate text-xs font-normal text-muted-foreground">{user.email}</p>
            )}
            <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-semibold text-violet-700">
              <Coins className="size-3" />
              {user.credits.toLocaleString()} credits available
            </p>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="rounded-lg px-2.5 py-2" render={<a href="#projects" />}>
          <FolderKanban /> My projects
        </DropdownMenuItem>
        <DropdownMenuItem className="rounded-lg px-2.5 py-2">
          <Sparkles /> Upgrade plan
        </DropdownMenuItem>
        <DropdownMenuItem className="rounded-lg px-2.5 py-2">
          <Settings /> Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          className="rounded-lg px-2.5 py-2"
          onClick={onSignOut}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

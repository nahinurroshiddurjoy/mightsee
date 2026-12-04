import type { LucideIcon } from "lucide-react";
import {
  Dumbbell,
  Wallet,
  Leaf,
  Plane,
  Music2,
  BookOpen,
  ShoppingBag,
  HeartPulse,
  Coffee,
  CalendarCheck,
} from "lucide-react";

export type AppPreview = {
  id: string;
  name: string;
  description: string;
  category: string;
  author: string;
  likes: number;
  remixes: number;
  icon: LucideIcon;
  /** Tailwind gradient classes for the preview canvas */
  gradient: string;
  /** Accent color used inside the phone mock */
  accent: string;
};

export type Project = AppPreview & {
  status: "generating" | "draft" | "published";
  updatedAt: string;
};

export const communityApps: AppPreview[] = [
  {
    id: "fitpulse",
    name: "FitPulse",
    description: "Personal workout tracker with streaks and AI coaching.",
    category: "Health & Fitness",
    author: "Aria Chen",
    likes: 1284,
    remixes: 312,
    icon: Dumbbell,
    gradient: "from-orange-100 via-rose-50 to-amber-50",
    accent: "bg-orange-500",
  },
  {
    id: "pennywise",
    name: "Pennywise",
    description: "Minimal budgeting app with smart spending insights.",
    category: "Finance",
    author: "Marcus Lee",
    likes: 986,
    remixes: 204,
    icon: Wallet,
    gradient: "from-emerald-100 via-teal-50 to-cyan-50",
    accent: "bg-emerald-500",
  },
  {
    id: "plantpal",
    name: "PlantPal",
    description: "Care reminders and plant identification from photos.",
    category: "Lifestyle",
    author: "Sofia Rossi",
    likes: 742,
    remixes: 158,
    icon: Leaf,
    gradient: "from-lime-100 via-green-50 to-emerald-50",
    accent: "bg-lime-600",
  },
  {
    id: "wanderly",
    name: "Wanderly",
    description: "Trip planner with shared itineraries and offline maps.",
    category: "Travel",
    author: "Kenji Sato",
    likes: 1532,
    remixes: 401,
    icon: Plane,
    gradient: "from-sky-100 via-blue-50 to-indigo-50",
    accent: "bg-sky-500",
  },
  {
    id: "loopbeat",
    name: "LoopBeat",
    description: "Pocket beat maker with loops, pads and sharing.",
    category: "Music",
    author: "Dev Patel",
    likes: 653,
    remixes: 97,
    icon: Music2,
    gradient: "from-fuchsia-100 via-purple-50 to-violet-50",
    accent: "bg-fuchsia-500",
  },
  {
    id: "readstack",
    name: "ReadStack",
    description: "Reading list with highlights, notes and goals.",
    category: "Education",
    author: "Emma Novak",
    likes: 819,
    remixes: 176,
    icon: BookOpen,
    gradient: "from-amber-100 via-yellow-50 to-orange-50",
    accent: "bg-amber-500",
  },
  {
    id: "cartly",
    name: "Cartly",
    description: "Boutique storefront with checkout and order tracking.",
    category: "Shopping",
    author: "Lucas Silva",
    likes: 1120,
    remixes: 288,
    icon: ShoppingBag,
    gradient: "from-rose-100 via-pink-50 to-red-50",
    accent: "bg-rose-500",
  },
  {
    id: "mindful",
    name: "Mindful",
    description: "Guided breathing, mood journal and sleep sounds.",
    category: "Wellness",
    author: "Nora Ahmed",
    likes: 1407,
    remixes: 356,
    icon: HeartPulse,
    gradient: "from-violet-100 via-indigo-50 to-blue-50",
    accent: "bg-violet-500",
  },
];

export const sampleProjects: Project[] = [
  {
    id: "brewhouse",
    name: "Brewhouse",
    description: "Coffee shop ordering app with loyalty rewards.",
    category: "Food & Drink",
    author: "You",
    likes: 0,
    remixes: 0,
    icon: Coffee,
    gradient: "from-amber-100 via-orange-50 to-stone-50",
    accent: "bg-amber-700",
    status: "published",
    updatedAt: "2 hours ago",
  },
  {
    id: "habitly",
    name: "Habitly",
    description: "Daily habit tracker with streaks and reminders.",
    category: "Productivity",
    author: "You",
    likes: 0,
    remixes: 0,
    icon: CalendarCheck,
    gradient: "from-indigo-100 via-violet-50 to-sky-50",
    accent: "bg-indigo-500",
    status: "draft",
    updatedAt: "Yesterday",
  },
];

export const quickPrompts: { label: string; emoji: string; prompt: string }[] = [
  {
    emoji: "🏋️",
    label: "Fitness tracker",
    prompt:
      "Build a fitness tracker app with workout logging, weekly progress charts, streaks and a clean onboarding flow.",
  },
  {
    emoji: "🛒",
    label: "E-commerce store",
    prompt:
      "Create a mobile storefront with product listings, search, a cart, checkout and order tracking.",
  },
  {
    emoji: "💬",
    label: "Chat app",
    prompt:
      "Build a real-time chat app with direct messages, group chats, image sharing and push notifications.",
  },
  {
    emoji: "💰",
    label: "Budget planner",
    prompt:
      "Design a personal budgeting app with expense categories, monthly limits and spending insights.",
  },
  {
    emoji: "🍔",
    label: "Food delivery",
    prompt:
      "Create a food delivery app with restaurant browsing, menus, cart, live order status and ratings.",
  },
  {
    emoji: "🧘",
    label: "Meditation",
    prompt:
      "Build a meditation app with guided sessions, a breathing timer, mood journal and daily reminders.",
  },
  {
    emoji: "✈️",
    label: "Travel planner",
    prompt:
      "Create a travel planner app with itineraries, saved places on a map and shared trips with friends.",
  },
];

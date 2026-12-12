import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "?";

export const formatNumber = (n: number) => n.toLocaleString("en-IN");

export const runtimeText = (minutes?: number | null) => {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
};

export const formatDate = (date: string | Date, options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric", year: "numeric" }) =>
  new Date(date).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", ...options });

// "5 min ago", "3 hr ago", then a plain date
export const timeAgo = (date: Date | string, now = Date.now()) => {
  const s = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} hr ago`;
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} day${s < 172800 ? "" : "s"} ago`;
  return formatDate(date);
};

export const LANGUAGES = [
  { value: "hi", label: "Hindi" },
  { value: "en", label: "English" },
  { value: "te", label: "Telugu" },
  { value: "ta", label: "Tamil" },
  { value: "ml", label: "Malayalam" },
  { value: "kn", label: "Kannada" },
  { value: "bn", label: "Bengali" },
  { value: "mr", label: "Marathi" },
  { value: "ko", label: "Korean" },
  { value: "ja", label: "Japanese" },
  { value: "es", label: "Spanish" },
  { value: "fr", label: "French" },
];

export const languageName = (code: string) =>
  LANGUAGES.find((l) => l.value === code)?.label || new Intl.DisplayNames(["en"], { type: "language" }).of(code) || code;

// Seen in the last 15 minutes
export const isRecent = (date: Date | string, minutes = 15) => Date.now() - new Date(date).getTime() < minutes * 60 * 1000;

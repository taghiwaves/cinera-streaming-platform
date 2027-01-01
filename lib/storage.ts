import type { Language } from "@/data/catalog";

const keys = {
  language: "cinera.language",
  watchlist: "cinera.watchlist",
  progress: "cinera.progress",
};

export function readLanguage(): Language {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(keys.language) === "de" ? "de" : "en";
}

export function saveLanguage(language: Language) {
  window.localStorage.setItem(keys.language, language);
}

export function readWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(keys.watchlist) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

export function saveWatchlist(ids: string[]) {
  window.localStorage.setItem(keys.watchlist, JSON.stringify([...new Set(ids)]));
}

export function readProgress(): Record<string, number> {
  if (typeof window === "undefined") return {};
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(keys.progress) ?? "{}");
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, number] => typeof entry[1] === "number" && entry[1] > 0 && entry[1] < 100));
  } catch {
    return {};
  }
}

export function saveProgress(progress: Record<string, number>) {
  window.localStorage.setItem(keys.progress, JSON.stringify(progress));
}

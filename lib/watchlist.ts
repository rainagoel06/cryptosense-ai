"use client";

// Watchlist persistence. This is a client-only, browser-storage feature —
// there's no auth/database in this project, so a watchlist lives in the
// visitor's own browser (localStorage) rather than being tied to an account.
// Swap this module out for a real API-backed store once you add auth.

const KEY = "cryptosense:watchlist";

export function getWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function setWatchlist(ids: string[]) {
  window.localStorage.setItem(KEY, JSON.stringify(ids));
  window.dispatchEvent(new CustomEvent("cryptosense:watchlist-change"));
}

export function isWatched(coinId: string): boolean {
  return getWatchlist().includes(coinId);
}

export function toggleWatch(coinId: string): string[] {
  const current = getWatchlist();
  const next = current.includes(coinId) ? current.filter((id) => id !== coinId) : [...current, coinId];
  setWatchlist(next);
  return next;
}

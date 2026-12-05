"use client";

import { useCallback, useEffect, useState } from "react";
import { getWatchlist, toggleWatch } from "./watchlist";

export function useWatchlist() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(getWatchlist());
    const onChange = () => setIds(getWatchlist());
    window.addEventListener("cryptosense:watchlist-change", onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener("cryptosense:watchlist-change", onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const toggle = useCallback((coinId: string) => {
    setIds(toggleWatch(coinId));
  }, []);

  return { ids, toggle, isWatched: (id: string) => ids.includes(id) };
}

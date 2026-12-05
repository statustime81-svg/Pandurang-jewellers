import { useCallback, useEffect, useState } from "react";
import { useAuth } from "./useAuth";

function readWishlist(userId: string): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(`pandurang-wishlist:${userId}`) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function useWishlist() {
  const { user } = useAuth();
  const userId = user?.id ?? "guest";
  const [ids, setIds] = useState<string[]>(() => readWishlist(userId));

  useEffect(() => {
    const syncWishlist = () => setIds(readWishlist(userId));
    syncWishlist();
    window.addEventListener("storage", syncWishlist);
    window.addEventListener("pandurang:wishlist-change", syncWishlist);
    return () => {
      window.removeEventListener("storage", syncWishlist);
      window.removeEventListener("pandurang:wishlist-change", syncWishlist);
    };
  }, [userId]);

  const isSaved = useCallback((productId: string) => ids.includes(productId), [ids]);

  const toggle = useCallback((productId: string) => {
    const next = ids.includes(productId)
      ? ids.filter((id) => id !== productId)
      : [...ids, productId];
    localStorage.setItem(`pandurang-wishlist:${userId}`, JSON.stringify(next));
    setIds(next);
    window.dispatchEvent(new Event("pandurang:wishlist-change"));
  }, [ids, userId]);

  return { ids, isSaved, toggle };
}

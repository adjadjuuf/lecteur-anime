"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Anime } from "@/lib/anilist";

const STORAGE_KEY = "sama-anime:favorites:v1";

export type FavoritesSnapshot = {
  favorites: Anime[];
  error: string | null;
  ready: boolean;
};

const SERVER_SNAPSHOT: FavoritesSnapshot = {
  favorites: [],
  error: null,
  ready: false,
};

let snapshot = SERVER_SNAPSHOT;
let initialized = false;
const listeners = new Set<() => void>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSafeImage(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== "string") return false;

  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".anilist.co") &&
      url.pathname.startsWith("/file/anilistcdn/")
    );
  } catch {
    return false;
  }
}

function isStoredAnime(value: unknown): value is Anime {
  if (!isRecord(value)) return false;

  return (
    typeof value.id === "number" &&
    Number.isSafeInteger(value.id) &&
    value.id !== 0 &&
    typeof value.title === "string" &&
    (typeof value.englishTitle === "string" || value.englishTitle === null) &&
    isSafeImage(value.image) &&
    (typeof value.score === "number" || value.score === null) &&
    (typeof value.episodes === "number" || value.episodes === null) &&
    (typeof value.type === "string" || value.type === null) &&
    Array.isArray(value.genres) &&
    value.genres.every((genre) => typeof genre === "string")
  );
}

function readSnapshot(): FavoritesSnapshot {
  let serialized: string | null;

  try {
    serialized = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return {
      favorites: [],
      error: "Le stockage local est inaccessible dans ce navigateur.",
      ready: true,
    };
  }

  if (serialized === null) {
    return { favorites: [], error: null, ready: true };
  }

  try {
    const data: unknown = JSON.parse(serialized);
    if (!Array.isArray(data) || !data.every(isStoredAnime)) {
      return {
        favorites: [],
        error: "Les favoris enregistrés sont illisibles. Vérifie le stockage local du navigateur.",
        ready: true,
      };
    }

    return { favorites: data, error: null, ready: true };
  } catch {
    return {
      favorites: [],
      error: "Les favoris enregistrés sont illisibles. Vérifie le stockage local du navigateur.",
      ready: true,
    };
  }
}

function getSnapshot() {
  if (typeof window !== "undefined" && !initialized) {
    initialized = true;
    snapshot = readSnapshot();
  }

  return snapshot;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

function notify() {
  listeners.forEach((listener) => listener());
}

function handleStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== STORAGE_KEY) return;
  initialized = true;
  snapshot = readSnapshot();
  notify();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (typeof window !== "undefined") {
    window.addEventListener("storage", handleStorage);
  }

  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", handleStorage);
    }
  };
}

function toggleStoredFavorite(anime: Anime) {
  if (typeof window === "undefined") return;

  const current = getSnapshot();
  if (current.error) return;

  const exists = current.favorites.some((favorite) => favorite.id === anime.id);
  const favorites = exists
    ? current.favorites.filter((favorite) => favorite.id !== anime.id)
    : [...current.favorites, anime];

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    snapshot = { favorites, error: null, ready: true };
  } catch {
    snapshot = {
      ...current,
      error: "Impossible d’enregistrer les favoris dans le stockage local.",
    };
  }

  notify();
}

function retryReadingFavorites() {
  if (typeof window === "undefined") return;
  initialized = true;
  snapshot = readSnapshot();
  notify();
}

export function useFavorites() {
  const current = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );
  const toggleFavorite = useCallback(
    (anime: Anime) => toggleStoredFavorite(anime),
    [],
  );
  const retry = useCallback(() => retryReadingFavorites(), []);

  return {
    favorites: current.favorites,
    error: current.error,
    isReady: current.ready,
    retry,
    toggleFavorite,
  };
}

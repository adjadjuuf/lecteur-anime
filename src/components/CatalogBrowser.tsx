"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AnimeCard, { AnimeSkeletonGrid } from "@/components/AnimeCard";
import AnimeSearchForm from "@/components/AnimeSearchForm";
import { useFavorites } from "@/lib/use-favorites";
import { fetchAnime } from "@/lib/anilist";
import type { Anime } from "@/lib/anilist";

function getErrorMessage(cause: unknown) {
  if (cause instanceof Error && cause.name === "TypeError") {
    return "Impossible de joindre AniList. Vérifie ta connexion et réessaie.";
  }

  return cause instanceof Error
    ? cause.message
    : "Une erreur inattendue empêche le chargement du catalogue.";
}

function translateGenre(genre: string) {
  const translations: Record<string, string> = {
    Action: "Action",
    Adventure: "Aventure",
    Comedy: "Comédie",
    Drama: "Drame",
    Fantasy: "Fantasy",
    Horror: "Horreur",
    Mystery: "Mystère",
    Romance: "Romance",
    "Sci-Fi": "Science-fiction",
    Sports: "Sport",
    Supernatural: "Surnaturel",
    Thriller: "Thriller",
  };

  return translations[genre] || genre;
}

type CatalogBrowserProps = {
  initialQuery: string;
};

export default function CatalogBrowser({ initialQuery }: CatalogBrowserProps) {
  const [anime, setAnime] = useState<Anime[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const { favorites, error: favoriteError, isReady, retry, toggleFavorite } =
    useFavorites();
  const favoriteIds = useMemo(
    () => new Set(favorites.map((favorite) => favorite.id)),
    [favorites],
  );

  useEffect(() => {
    const controller = new AbortController();
    requestRef.current = controller;

    void fetchAnime(initialQuery, controller.signal, 24)
      .then((catalog) => {
        if (!controller.signal.aborted) setAnime(catalog.anime);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => requestRef.current?.abort();
  }, [initialQuery]);

  const genres = useMemo(
    () => [...new Set(anime.flatMap((item) => item.genres))].sort(),
    [anime],
  );
  const visibleAnime = selectedGenre
    ? anime.filter((item) => item.genres.includes(selectedGenre))
    : anime;

  function retryCatalogue() {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setSelectedGenre(null);
    setError(null);
    setIsLoading(true);

    void fetchAnime(initialQuery, controller.signal, 24)
      .then((catalog) => {
        if (!controller.signal.aborted) setAnime(catalog.anime);
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(getErrorMessage(cause));
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
  }

  return (
    <section aria-labelledby="catalog-title" className="pb-12">
      <div className="mb-8 grid gap-7 lg:grid-cols-[1fr_0.8fr] lg:items-end">
        <div>
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
            {initialQuery ? "Une nouvelle piste à explorer" : "Les tendances AniList"}
          </p>
          <h1
            className="font-serif text-5xl font-medium tracking-tight text-[#fff0e5] sm:text-6xl"
            id="catalog-title"
          >
            {initialQuery ? (
              <>
                Résultats pour{" "}
                <span className="italic text-[#efb8c2]">« {initialQuery} »</span>
              </>
            ) : (
              <>
                Le catalogue, <span className="italic text-[#efb8c2]">à ta façon.</span>
              </>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-6 text-[#c3a49b]">
            Cherche un titre, parcours les genres et garde tes prochaines
            découvertes sous la main.
          </p>
        </div>
        <AnimeSearchForm initialValue={initialQuery} variant="large" />
      </div>

      {favoriteError && (
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-5 py-4"
          role="alert"
        >
          <p className="text-sm leading-6 text-[#dec3b9]">{favoriteError}</p>
          <button
            className="text-sm font-semibold text-[#efb8c2] underline underline-offset-4"
            onClick={retry}
            type="button"
          >
            Réessayer
          </button>
        </div>
      )}

      {!isLoading && !error && genres.length > 0 && (
        <div
          aria-label="Filtrer par genre"
          className="mb-8 flex flex-wrap gap-2"
          role="group"
        >
          <button
            aria-pressed={selectedGenre === null}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              selectedGenre === null
                ? "border-[#efb8c2] bg-[#e9aeb9] text-[#482824]"
                : "border-[#f5d6cd]/20 bg-[#fff2e8]/[0.04] text-[#dec3b9] hover:border-[#efb8c2]/50"
            }`}
            onClick={() => setSelectedGenre(null)}
            type="button"
          >
            Tous
          </button>
          {genres.map((genre) => (
            <button
              aria-pressed={selectedGenre === genre}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                selectedGenre === genre
                  ? "border-[#efb8c2] bg-[#e9aeb9] text-[#482824]"
                  : "border-[#f5d6cd]/20 bg-[#fff2e8]/[0.04] text-[#dec3b9] hover:border-[#efb8c2]/50"
              }`}
              key={genre}
              onClick={() => setSelectedGenre(genre)}
              type="button"
            >
              {translateGenre(genre)}
            </button>
          ))}
        </div>
      )}

      <p aria-live="polite" className="mb-5 text-sm text-[#c3a49b]">
        {isLoading
          ? "On prépare le catalogue…"
          : error
            ? "Catalogue indisponible"
            : `${visibleAnime.length} anime à découvrir`}
      </p>

      {error ? (
        <div
          className="rounded-[1.8rem] border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-6 py-10 text-center"
          role="alert"
        >
          <p className="font-serif text-2xl text-[#ffe8df]">
            Le catalogue prend une petite pause.
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#c5a49a]">
            {error}
          </p>
          <button
            className="mt-5 rounded-full bg-[#e9aeb9] px-5 py-2.5 text-sm font-semibold text-[#482824] transition hover:bg-[#f4cbd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
            onClick={retryCatalogue}
            type="button"
          >
            Réessayer
          </button>
        </div>
      ) : isLoading ? (
        <AnimeSkeletonGrid />
      ) : visibleAnime.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {visibleAnime.map((item, index) => (
            <AnimeCard
              anime={item}
              index={index}
              isFavorite={favoriteIds.has(item.id)}
              isFavoriteReady={isReady && !favoriteError}
              key={item.id}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[1.8rem] border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-6 py-12 text-center">
          <p className="font-serif text-2xl text-[#ffe8df]">
            {selectedGenre
              ? `Pas d’anime affiché dans le genre ${translateGenre(selectedGenre)}.`
              : initialQuery
                ? "Aucun anime trouvé pour ce titre."
                : "Aucune suggestion pour le moment."}
          </p>
          <p className="mt-2 text-sm text-[#c5a49a]">
            Essaie un autre titre ou une autre sélection.
          </p>
        </div>
      )}
    </section>
  );
}

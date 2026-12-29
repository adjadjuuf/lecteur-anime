"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AnimeCard, { AnimeSkeletonGrid } from "@/components/AnimeCard";
import SiteHeader from "@/components/SiteHeader";
import { ArrowIcon } from "@/components/icons";
import { useFavorites } from "@/lib/use-favorites";
import { fetchAnime } from "@/lib/anilist";
import type { Anime } from "@/lib/anilist";

const STARTER_PICKS: Anime[] = [
  {
    id: -1,
    title: "Violet Evergarden",
    englishTitle: null,
    image: null,
    score: 9.0,
    episodes: 13,
    type: "TV",
    genres: ["Drame", "Fantasy"],
  },
  {
    id: -2,
    title: "Frieren: Beyond Journey’s End",
    englishTitle: null,
    image: null,
    score: 9.3,
    episodes: 28,
    type: "TV",
    genres: ["Aventure", "Fantasy"],
  },
  {
    id: -3,
    title: "A Sign of Affection",
    englishTitle: null,
    image: null,
    score: 8.2,
    episodes: 12,
    type: "TV",
    genres: ["Romance", "Drame"],
  },
  {
    id: -4,
    title: "The Apothecary Diaries",
    englishTitle: null,
    image: null,
    score: 8.9,
    episodes: 24,
    type: "TV",
    genres: ["Mystère", "Drame"],
  },
];

function getErrorMessage(cause: unknown) {
  if (cause instanceof Error && cause.name === "TypeError") {
    return "Vérifie ta connexion internet pour retrouver les tendances AniList.";
  }

  return cause instanceof Error
    ? cause.message
    : "Une erreur inattendue empêche le chargement des tendances.";
}

export default function AnimeDiscovery() {
  const [anime, setAnime] = useState<Anime[]>(STARTER_PICKS);
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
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

    void fetchAnime("", controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return;
        setAnime(catalog.anime);
        setFeaturedImage(catalog.featuredCharacterImage);
        setUsingFallback(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(cause));
        setUsingFallback(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => requestRef.current?.abort();
  }, []);

  const retryTrending = useCallback(() => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setError(null);
    setIsLoading(true);

    void fetchAnime("", controller.signal)
      .then((catalog) => {
        if (controller.signal.aborted) return;
        setAnime(catalog.anime);
        setFeaturedImage(catalog.featuredCharacterImage);
        setUsingFallback(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(cause));
        setUsingFallback(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });
  }, []);

  const heroBackground = featuredImage
    ? `linear-gradient(90deg, rgba(28, 14, 14, .96) 0%, rgba(35, 18, 19, .82) 48%, rgba(35, 18, 19, .18) 100%), linear-gradient(0deg, #251414 0%, transparent 58%), url("${featuredImage}")`
    : "radial-gradient(ellipse at 82% 30%, rgba(226, 166, 174, .3), transparent 34%), radial-gradient(ellipse at 74% 77%, rgba(139, 86, 74, .55), transparent 42%), linear-gradient(115deg, #2c1718 10%, #573331 58%, #251515)";

  return (
    <>
      <SiteHeader />
      <main className="relative mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-14">
        <section
          aria-labelledby="hero-title"
          className="relative isolate min-h-[530px] overflow-hidden rounded-[2rem] border border-[#f5d6cd]/15 shadow-[0_35px_80px_rgba(9,4,5,0.3)] sm:min-h-[590px] lg:min-h-[640px]"
          style={{
            backgroundImage: heroBackground,
            backgroundPosition: "center 24%",
            backgroundSize: "cover",
          }}
        >
          <div className="absolute inset-0 -z-10 bg-[#211211]/20" />
          <div className="relative flex min-h-[530px] flex-col justify-end px-6 py-10 sm:min-h-[590px] sm:px-10 sm:py-12 lg:min-h-[640px] lg:px-16 lg:py-16">
            <p className="mb-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.3em] text-[#f0bac4] sm:text-xs">
              <span className="h-px w-9 bg-[#f0bac4]" />
              Un monde à ressentir
            </p>
            <h1
              className="max-w-[740px] font-serif text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-[#fff1e6] sm:text-7xl lg:text-[88px]"
              id="hero-title"
            >
              Les histoires qui restent{" "}
              <span className="italic text-[#efb8c2]">avec toi.</span>
            </h1>
            <p className="mt-6 max-w-lg text-sm leading-6 text-[#f1ddd2] sm:text-base sm:leading-7">
              Des mondes à explorer, des émotions à collectionner. Trouve
              l’anime qui va accompagner tes prochaines soirées.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-[#e9aeb9] px-6 py-3 text-sm font-bold text-[#482824] shadow-[0_8px_24px_rgba(11,5,5,0.2)] transition hover:-translate-y-0.5 hover:bg-[#f4cbd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
                href="/catalogue"
              >
                Explorer le catalogue
                <ArrowIcon className="transition-transform group-hover:translate-x-1" />
              </Link>
              <span className="text-xs font-medium text-[#f1ddd2]">
                Une prochaine obsession t’attend.
              </span>
            </div>
            {error && (
              <div
                className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-5 text-[#f5d6cd]"
                role="alert"
              >
                <p>
                  {error} La sélection éditoriale reste disponible plus bas.
                </p>
                <button
                  className="font-semibold underline underline-offset-4"
                  onClick={retryTrending}
                  type="button"
                >
                  Réessayer
                </button>
              </div>
            )}
          </div>
          <span
            aria-hidden="true"
            className="absolute right-8 top-8 hidden rotate-6 rounded-full border border-[#fff0e5]/30 bg-[#2b1718]/50 px-4 py-2 font-serif text-xs italic text-[#fff0e5] backdrop-blur sm:block lg:right-12 lg:top-12"
          >
            take it slow · feel it all
          </span>
        </section>

        <section aria-labelledby="suggestions-title" className="pt-14 sm:pt-20">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.25em] text-[#e2a6ae]">
                {usingFallback ? "La sélection du club" : "À voir en ce moment"}
              </p>
              <h2
                className="font-serif text-3xl font-medium tracking-tight text-[#fff0e5] sm:text-4xl"
                id="suggestions-title"
              >
                {usingFallback ? (
                  <>
                    Nos petites <span className="italic text-[#efb8c2]">pépites.</span>
                  </>
                ) : (
                  <>
                    Les belles <span className="italic text-[#efb8c2]">histoires.</span>
                  </>
                )}
              </h2>
            </div>
            <Link
              className="group inline-flex items-center gap-2 rounded-sm pb-1 text-sm font-semibold text-[#efb8c2] transition hover:text-[#ffe7dc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4cbd0]"
              href="/catalogue"
            >
              Tout le catalogue
              <ArrowIcon className="transition-transform group-hover:translate-x-1" />
            </Link>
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

          {isLoading ? (
            <AnimeSkeletonGrid />
          ) : (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
              {anime.map((item, index) => (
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
          )}
        </section>

        <section className="mt-16 overflow-hidden rounded-[1.8rem] border border-[#f5d6cd]/10 bg-[#fff2e8]/[0.04] px-6 py-7 sm:px-9 sm:py-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
                Ton prochain voyage commence ici
              </p>
              <h2 className="mt-2 font-serif text-2xl text-[#fff0e5] sm:text-3xl">
                Garde les histoires qui te touchent.
              </h2>
            </div>
            <Link
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[#efb8c2]/40 px-5 py-2.5 text-sm font-semibold text-[#efb8c2] transition hover:bg-[#efb8c2] hover:text-[#482824] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
              href="/favoris"
            >
              Voir mes favoris
            </Link>
          </div>
        </section>

        <footer className="flex flex-col gap-2 py-9 text-xs text-[#a98c84] sm:flex-row sm:items-center sm:justify-between">
          <p>© Sama Anime. Fait pour les belles histoires.</p>
          <Link
            className="w-fit rounded-sm transition hover:text-[#efb8c2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
            href="/catalogue"
          >
            Découvrir le catalogue
          </Link>
        </footer>
      </main>
    </>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { HeartIcon } from "@/components/icons";
import { useFavorites } from "@/lib/use-favorites";
import { fetchAnimeDetails } from "@/lib/anilist";
import type { Anime, AnimeDetails, AnimeTrailer } from "@/lib/anilist";

type DetailState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "not-found" }
  | { status: "success"; anime: AnimeDetails };

type AnimeDetailProps = {
  animeId: number;
};

function getErrorMessage(cause: unknown) {
  if (cause instanceof Error && cause.name === "TypeError") {
    return "Impossible de joindre AniList. Vérifie ta connexion et réessaie.";
  }

  return cause instanceof Error
    ? cause.message
    : "Une erreur inattendue empêche le chargement de cette fiche.";
}

function getTrailerEmbedUrl(trailer: AnimeTrailer) {
  return trailer.site === "youtube"
    ? `https://www.youtube-nocookie.com/embed/${trailer.id}`
    : `https://www.dailymotion.com/embed/video/${trailer.id}`;
}

function getStatusLabel(status: string | null) {
  const labels: Record<string, string> = {
    CANCELLED: "Annulé",
    FINISHED: "Terminé",
    HIATUS: "En pause",
    NOT_YET_RELEASED: "À venir",
    RELEASING: "En cours",
  };

  return status ? labels[status] || status : null;
}

function getSeasonLabel(season: string | null, year: number | null) {
  const seasons: Record<string, string> = {
    FALL: "Automne",
    SPRING: "Printemps",
    SUMMER: "Été",
    WINTER: "Hiver",
  };
  const label = season ? seasons[season] || season : null;

  if (label && year) return `${label} ${year}`;
  if (year) return String(year);
  return label;
}

export function AnimeDetailSkeleton() {
  return (
    <section aria-busy="true" className="pb-12">
      <div className="mb-6 h-5 w-36 animate-pulse rounded-full bg-[#452c29]" />
      <div className="grid min-h-[430px] animate-pulse gap-8 rounded-[2rem] border border-[#f5d6cd]/10 bg-[#fff2e8]/[0.04] p-6 sm:grid-cols-[200px_1fr] sm:p-10">
        <div className="mx-auto aspect-[3/4] w-full max-w-[220px] rounded-2xl bg-[#452c29]" />
        <div className="flex flex-col justify-end gap-5">
          <div className="h-4 w-32 rounded-full bg-[#452c29]" />
          <div className="h-12 w-3/4 rounded-full bg-[#452c29]" />
          <div className="h-4 w-1/2 rounded-full bg-[#452c29]" />
          <div className="h-11 w-40 rounded-full bg-[#452c29]" />
        </div>
      </div>
    </section>
  );
}

export default function AnimeDetail({ animeId }: AnimeDetailProps) {
  const [detail, setDetail] = useState<DetailState>({ status: "loading" });
  const requestRef = useRef<AbortController | null>(null);
  const {
    favorites,
    error: favoriteError,
    isReady: favoritesReady,
    retry: retryFavorites,
    toggleFavorite,
  } = useFavorites();

  const loadDetails = useCallback(
    (controller: AbortController) => {
      requestRef.current = controller;

      void fetchAnimeDetails(animeId, controller.signal)
        .then((anime) => {
          if (controller.signal.aborted) return;
          setDetail(
            anime ? { status: "success", anime } : { status: "not-found" },
          );
        })
        .catch((cause: unknown) => {
          if (!controller.signal.aborted) {
            setDetail({ status: "error", message: getErrorMessage(cause) });
          }
        });
    },
    [animeId],
  );

  useEffect(() => {
    loadDetails(new AbortController());
    return () => requestRef.current?.abort();
  }, [loadDetails]);

  function retryDetails() {
    requestRef.current?.abort();
    setDetail({ status: "loading" });
    loadDetails(new AbortController());
  }

  if (detail.status === "loading") return <AnimeDetailSkeleton />;

  if (detail.status === "error" || detail.status === "not-found") {
    const message =
      detail.status === "error"
        ? detail.message
        : "Cette fiche n’existe pas ou a été retirée d’AniList.";

    return (
      <section aria-labelledby="detail-error-title" className="pb-12">
        <Link
          className="mb-6 inline-flex rounded-sm text-sm font-semibold text-[#efb8c2] transition hover:text-[#ffe7dc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4cbd0]"
          href="/catalogue"
        >
          ← Retour au catalogue
        </Link>
        <div
          className="rounded-[1.8rem] border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-6 py-12 text-center"
          role={detail.status === "error" ? "alert" : undefined}
        >
          <h1
            className="font-serif text-3xl text-[#ffe8df]"
            id="detail-error-title"
          >
            {detail.status === "error"
              ? "La fiche est momentanément indisponible."
              : "Anime introuvable."}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[#c5a49a]">
            {message}
          </p>
          {detail.status === "error" && (
            <button
              className="mt-6 rounded-full bg-[#e9aeb9] px-5 py-2.5 text-sm font-semibold text-[#482824] transition hover:bg-[#f4cbd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
              onClick={retryDetails}
              type="button"
            >
              Réessayer
            </button>
          )}
        </div>
      </section>
    );
  }

  const { anime } = detail;
  const title = anime.englishTitle || anime.title;
  const isFavorite = favorites.some((favorite) => favorite.id === anime.id);
  const season = getSeasonLabel(anime.season, anime.seasonYear);
  const status = getStatusLabel(anime.status);
  const favoriteAnime: Anime = {
    id: anime.id,
    title: anime.title,
    englishTitle: anime.englishTitle,
    image: anime.image,
    score: anime.score,
    episodes: anime.episodes,
    type: anime.type,
    genres: anime.genres,
  };

  return (
    <section aria-labelledby="anime-title" className="pb-12">
      <Link
        className="mb-6 inline-flex rounded-sm text-sm font-semibold text-[#efb8c2] transition hover:text-[#ffe7dc] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4cbd0]"
        href="/catalogue"
      >
        ← Retour au catalogue
      </Link>

      {favoriteError && (
        <div
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-5 py-4"
          role="alert"
        >
          <p className="text-sm leading-6 text-[#dec3b9]">{favoriteError}</p>
          <button
            className="text-sm font-semibold text-[#efb8c2] underline underline-offset-4"
            onClick={retryFavorites}
            type="button"
          >
            Réessayer
          </button>
        </div>
      )}

      <div className="relative isolate overflow-hidden rounded-[2rem] border border-[#f5d6cd]/15 shadow-[0_30px_75px_rgba(9,4,5,0.28)]">
        {anime.bannerImage ? (
          <Image
            alt=""
            aria-hidden="true"
            className="z-0 object-cover opacity-35"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 90vw"
            src={anime.bannerImage}
            unoptimized
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 bg-gradient-to-br from-[#68413e] via-[#392320] to-[#251414]"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-r from-[#261514]/95 via-[#261514]/85 to-[#261514]/55"
        />
        <div className="relative z-20 grid gap-7 p-5 sm:grid-cols-[200px_minmax(0,1fr)] sm:items-end sm:gap-9 sm:p-9 lg:gap-12 lg:p-12">
          <div className="relative mx-auto aspect-[3/4] w-full max-w-[220px] overflow-hidden rounded-[1.5rem] bg-[#4d3230] shadow-[0_20px_45px_rgba(0,0,0,0.35)] ring-1 ring-white/15 sm:mx-0">
            {anime.image ? (
              <Image
                alt={`Affiche de ${title}`}
                className="object-cover"
                fill
                priority
                sizes="(max-width: 640px) 55vw, 220px"
                src={anime.image}
                unoptimized
              />
            ) : (
              <div className="flex h-full items-center justify-center p-5 text-center font-serif text-2xl text-[#fff0e5]">
                Affiche indisponible
              </div>
            )}
          </div>

          <div className="min-w-0 pb-1">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#efb8c2]">
              Fiche anime · AniList
            </p>
            <h1
              className="max-w-4xl font-serif text-4xl font-medium leading-[1.04] tracking-tight text-[#fff0e5] sm:text-5xl lg:text-6xl"
              id="anime-title"
            >
              {title}
            </h1>
            {anime.englishTitle && anime.englishTitle !== anime.title && (
              <p className="mt-2 text-sm text-[#d3aaa0]">{anime.title}</p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#f1ddd2]">
              {anime.type && (
                <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1.5">
                  {anime.type}
                </span>
              )}
              {season && (
                <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1.5">
                  {season}
                </span>
              )}
              {status && (
                <span className="rounded-full border border-white/15 bg-black/20 px-3 py-1.5">
                  {status}
                </span>
              )}
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              {anime.score !== null && (
                <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#efb8c2]/30 bg-[#2b1718]/75 px-4 text-sm font-semibold text-[#fff0e5]">
                  <span aria-hidden="true" className="text-[#efb8c2]">
                    ✦
                  </span>
                  {anime.score.toFixed(1)} / 10
                  <span className="font-normal text-[#d3aaa0]">AniList</span>
                </span>
              )}
              <button
                aria-label={
                  isFavorite
                    ? `Retirer ${title} des favoris`
                    : `Ajouter ${title} aux favoris`
                }
                aria-pressed={isFavorite}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#efb8c2]/40 bg-[#2b1718]/75 px-4 text-sm font-semibold text-[#ffe7dc] transition hover:border-[#efb8c2] hover:bg-[#593a35] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
                disabled={!favoritesReady || Boolean(favoriteError)}
                onClick={() => toggleFavorite(favoriteAnime)}
                type="button"
              >
                <HeartIcon filled={isFavorite} />
                {isFavorite ? "Dans mes favoris" : "Ajouter aux favoris"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-9 grid gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,0.75fr)] lg:gap-10">
        <article className="rounded-[1.8rem] border border-[#f5d6cd]/10 bg-[#fff2e8]/[0.04] p-6 sm:p-8">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
            L’histoire
          </p>
          <h2 className="font-serif text-3xl text-[#fff0e5]">Synopsis</h2>
          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-[#ddc6bc]">
            {anime.description ||
              "Le synopsis de cet anime n’est pas encore disponible sur AniList."}
          </p>
        </article>

        <aside className="rounded-[1.8rem] border border-[#f5d6cd]/10 bg-[#fff2e8]/[0.04] p-6 sm:p-8">
          <h2 className="font-serif text-2xl text-[#fff0e5]">
            À propos de l’anime
          </h2>
          <dl className="mt-5 divide-y divide-[#f5d6cd]/10">
            {anime.episodes !== null && (
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-[#b99a91]">Épisodes</dt>
                <dd className="text-right font-medium text-[#f1ddd2]">
                  {anime.episodes}
                </dd>
              </div>
            )}
            {anime.source && (
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="text-[#b99a91]">Source</dt>
                <dd className="text-right font-medium text-[#f1ddd2]">
                  {anime.source}
                </dd>
              </div>
            )}
            {anime.studios.length > 0 && (
              <div className="flex justify-between gap-4 py-3 text-sm">
                <dt className="shrink-0 text-[#b99a91]">Studio</dt>
                <dd className="text-right font-medium text-[#f1ddd2]">
                  {anime.studios.join(", ")}
                </dd>
              </div>
            )}
          </dl>

          {anime.genres.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#e2a6ae]">
                Genres
              </h3>
              <ul className="flex flex-wrap gap-2">
                {anime.genres.map((genre) => (
                  <li
                    className="rounded-full border border-[#efb8c2]/20 bg-[#efb8c2]/[0.08] px-3 py-1.5 text-xs text-[#f1ddd2]"
                    key={genre}
                  >
                    {genre}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <section aria-labelledby="trailer-title" className="mt-9">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
          Un aperçu en images
        </p>
        <h2
          className="mb-5 font-serif text-3xl text-[#fff0e5]"
          id="trailer-title"
        >
          Bande-annonce
        </h2>
        {anime.trailer ? (
          <div className="aspect-video overflow-hidden rounded-[1.8rem] border border-[#f5d6cd]/15 bg-[#160d0d] shadow-[0_20px_55px_rgba(0,0,0,0.25)]">
            <iframe
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full"
              referrerPolicy="strict-origin-when-cross-origin"
              src={getTrailerEmbedUrl(anime.trailer)}
              title={`Bande-annonce de ${title}`}
            />
          </div>
        ) : (
          <p className="rounded-2xl border border-[#f5d6cd]/10 bg-[#fff2e8]/[0.04] px-5 py-4 text-sm text-[#c3a49b]">
            Aucune bande-annonce n’est disponible pour cet anime sur AniList.
          </p>
        )}
      </section>
    </section>
  );
}

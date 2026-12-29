"use client";

import Image from "next/image";
import Link from "next/link";
import type { Anime } from "@/lib/anilist";
import { HeartIcon } from "@/components/icons";

type AnimeCardProps = {
  anime: Anime;
  index: number;
  isFavorite: boolean;
  isFavoriteReady: boolean;
  onToggleFavorite: (anime: Anime) => void;
};

export default function AnimeCard({
  anime,
  index,
  isFavorite,
  isFavoriteReady,
  onToggleFavorite,
}: AnimeCardProps) {
  const title = anime.englishTitle || anime.title;
  const detailHref =
    anime.id > 0
      ? `/anime/${anime.id}`
      : `/catalogue?q=${encodeURIComponent(title)}`;

  return (
    <article className="group min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[1.4rem] bg-[#68413e] shadow-[0_16px_34px_rgba(12,5,5,0.2)] ring-1 ring-[#efb8c2]/15 transition duration-500 group-hover:-translate-y-1.5 group-hover:shadow-[0_24px_42px_rgba(12,5,5,0.35)]">
        <Link
          aria-label={`Ouvrir la fiche de ${title}`}
          className="absolute inset-0 overflow-hidden rounded-[1.4rem] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
          href={detailHref}
        >
          {anime.image ? (
            <Image
              alt={`Affiche de ${title}`}
              className="object-cover transition duration-700 group-hover:scale-[1.04]"
              fill
              sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 18vw"
              src={anime.image}
              unoptimized
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full flex-col justify-between bg-[#4d3230] p-5 text-[#fff3e8]"
            >
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/65">
                Affiche indisponible
              </span>
              <span className="font-serif text-[clamp(1.5rem,3vw,2.4rem)] leading-[0.98]">
                {title}
              </span>
              <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-white/65">
                Image AniList indisponible
              </span>
            </div>
          )}
        </Link>

        <span className="pointer-events-none absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-[#3c211f]/90 font-serif text-sm text-[#ffe7dc] shadow-sm backdrop-blur">
          {String(index + 1).padStart(2, "0")}
        </span>
        <button
          aria-label={
            isFavorite
              ? `Retirer ${title} des favoris`
              : `Ajouter ${title} aux favoris`
          }
          aria-pressed={isFavorite}
          className="absolute right-3 top-3 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-[#3c211f]/90 text-[#f3b2c2] shadow-sm backdrop-blur transition hover:scale-105 hover:bg-[#593a35] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
          disabled={!isFavoriteReady}
          onClick={() => onToggleFavorite(anime)}
          type="button"
        >
          <HeartIcon filled={isFavorite} />
        </button>
        {anime.score !== null && (
          <span className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-full bg-[#3c211f]/90 px-3 py-1.5 text-xs font-semibold text-[#ffe7dc] backdrop-blur">
            <span className="mr-1 text-[#f3b2c2]">✦</span>
            {anime.score.toFixed(1)}
          </span>
        )}
      </div>

      <div className="px-1 pt-4">
        <h3 className="line-clamp-2 min-h-12 font-serif text-lg font-semibold text-[#fff0e5] sm:text-2xl">
          <Link
            className="rounded-sm transition hover:text-[#efb8c2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
            href={detailHref}
          >
            {title}
          </Link>
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-[#d3aaa0]">
          {anime.type && <span>{anime.type}</span>}
          {anime.type && anime.episodes !== null && <span aria-hidden="true">·</span>}
          {anime.episodes !== null && <span>{anime.episodes} épisodes</span>}
          {anime.genres[0] && (
            <>
              {(anime.type || anime.episodes !== null) && <span aria-hidden="true">·</span>}
              <span>{anime.genres[0]}</span>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function AnimeSkeletonGrid() {
  return (
    <div
      aria-label="Chargement des suggestions"
      className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div aria-hidden="true" className="space-y-4" key={index}>
          <div className="aspect-[3/4] animate-pulse rounded-[1.4rem] bg-[#452c29]" />
          <div className="h-6 w-3/4 animate-pulse rounded-full bg-[#452c29]" />
          <div className="h-3 w-1/2 animate-pulse rounded-full bg-[#452c29]" />
        </div>
      ))}
    </div>
  );
}

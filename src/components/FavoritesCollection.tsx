"use client";

import Link from "next/link";
import AnimeCard from "@/components/AnimeCard";
import { useFavorites } from "@/lib/use-favorites";

export default function FavoritesCollection() {
  const { favorites, error, isReady, retry, toggleFavorite } = useFavorites();

  return (
    <section aria-labelledby="favorites-title" className="pb-12">
      <div className="mb-8">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
          Ta collection, rien qu’à toi
        </p>
        <h1
          className="font-serif text-5xl font-medium tracking-tight text-[#fff0e5] sm:text-6xl"
          id="favorites-title"
        >
          Mes <span className="italic text-[#efb8c2]">coups de cœur.</span>
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-[#c3a49b]">
          Tes favoris sont enregistrés sur cet appareil, sans compte.
        </p>
      </div>

      {error ? (
        <div
          className="rounded-[1.8rem] border border-[#e5a6ac]/25 bg-[#fff0e5]/[0.06] px-6 py-10 text-center"
          role="alert"
        >
          <p className="font-serif text-2xl text-[#ffe8df]">
            Ta collection n’est pas accessible.
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-[#c5a49a]">
            {error}
          </p>
          <button
            className="mt-5 rounded-full bg-[#e9aeb9] px-5 py-2.5 text-sm font-semibold text-[#482824] transition hover:bg-[#f4cbd0]"
            onClick={retry}
            type="button"
          >
            Réessayer
          </button>
        </div>
      ) : !isReady ? (
        <p aria-live="polite" className="text-sm text-[#c3a49b]">
          On ouvre ta collection…
        </p>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-7">
          {favorites.map((anime, index) => (
            <AnimeCard
              anime={anime}
              index={index}
              isFavorite
              isFavoriteReady
              key={anime.id}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-[#efb8c2]/15 bg-[#fff2e8]/[0.04] px-6 py-14 text-center">
          <span
            aria-hidden="true"
            className="mx-auto flex h-16 w-16 rotate-[-8deg] items-center justify-center rounded-[1.4rem] bg-[#e9aeb9] font-serif text-3xl text-[#482824] shadow-[5px_5px_0_#875a55]"
          >
            ♡
          </span>
          <h2 className="mt-6 font-serif text-3xl text-[#fff0e5]">
            Il y a de la place pour un coup de cœur.
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[#c3a49b]">
            Ajoute un anime avec le cœur sur sa fiche et il t’attendra ici.
          </p>
          <Link
            className="mt-7 inline-flex rounded-full bg-[#e9aeb9] px-5 py-3 text-sm font-semibold text-[#482824] transition hover:bg-[#f4cbd0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4cbd0]"
            href="/catalogue"
          >
            Explorer le catalogue
          </Link>
        </div>
      )}
    </section>
  );
}

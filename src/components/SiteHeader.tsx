import Link from "next/link";
import AnimeSearchForm from "@/components/AnimeSearchForm";

type SiteHeaderProps = {
  activeRoute?: "catalogue" | "favoris";
  searchValue?: string;
};

export default function SiteHeader({
  activeRoute,
  searchValue = "",
}: SiteHeaderProps) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-5 px-5 py-5 sm:px-8 lg:px-14 lg:py-7">
      <Link aria-label="Sama Anime, accueil" className="group flex items-center gap-3" href="/">
        <span className="flex h-11 w-11 rotate-[-8deg] items-center justify-center rounded-[1.1rem] bg-[#e9aeb9] font-serif text-2xl font-bold text-[#4b2925] shadow-[4px_4px_0_#875a55] transition group-hover:rotate-0">
          s
        </span>
        <span className="leading-none">
          <span className="block font-serif text-2xl font-bold tracking-tight text-[#fff0e5]">
            sama
          </span>
          <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.3em] text-[#dda5a6]">
            anime club
          </span>
        </span>
      </Link>

      <nav
        aria-label="Navigation principale"
        className="order-4 flex w-full items-center justify-center gap-8 border-t border-[#f5d6cd]/10 pt-4 text-sm font-medium text-[#ead1c6] md:order-none md:w-auto md:justify-start md:gap-6 md:border-0 md:pt-0"
      >
        <Link
          aria-current={activeRoute === "catalogue" ? "page" : undefined}
          className={`transition hover:text-[#f1b6c1] ${
            activeRoute === "catalogue" ? "text-[#efb8c2]" : ""
          }`}
          href="/catalogue"
        >
          Catalogue
        </Link>
        <Link
          aria-current={activeRoute === "favoris" ? "page" : undefined}
          className={`transition hover:text-[#f1b6c1] ${
            activeRoute === "favoris" ? "text-[#efb8c2]" : ""
          }`}
          href="/favoris"
        >
          Mes favoris
        </Link>
      </nav>

      <AnimeSearchForm initialValue={searchValue} />
    </header>
  );
}

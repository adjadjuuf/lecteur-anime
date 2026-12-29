import FavoritesCollection from "@/components/FavoritesCollection";
import SiteHeader from "@/components/SiteHeader";

export default function FavoritesPage() {
  return (
    <>
      <SiteHeader activeRoute="favoris" />
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-14">
        <FavoritesCollection />
      </main>
    </>
  );
}

import { Suspense } from "react";
import { AnimeSkeletonGrid } from "@/components/AnimeCard";
import CatalogBrowser from "@/components/CatalogBrowser";
import SiteHeader from "@/components/SiteHeader";

type CataloguePageProps = {
  searchParams: Promise<{ q?: string | string[] }>;
};

async function CatalogueContent({
  searchParams,
}: CataloguePageProps) {
  const params = await searchParams;
  const queryParam = Array.isArray(params.q) ? params.q[0] : params.q;
  const query = queryParam?.trim() ?? "";

  return <CatalogBrowser initialQuery={query} />;
}

export default function CataloguePage(props: CataloguePageProps) {
  return (
    <>
      <SiteHeader activeRoute="catalogue" />
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-14">
        <Suspense
          fallback={
            <section aria-busy="true" className="pb-12">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2a6ae]">
                Préparation de ta prochaine découverte
              </p>
              <h1 className="mb-8 font-serif text-5xl font-medium tracking-tight text-[#fff0e5] sm:text-6xl">
                Le catalogue,{" "}
                <span className="italic text-[#efb8c2]">à ta façon.</span>
              </h1>
              <AnimeSkeletonGrid />
            </section>
          }
        >
          <CatalogueContent searchParams={props.searchParams} />
        </Suspense>
      </main>
    </>
  );
}

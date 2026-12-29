import { Suspense } from "react";
import { notFound } from "next/navigation";
import AnimeDetail, {
  AnimeDetailSkeleton,
} from "@/components/AnimeDetail";
import SiteHeader from "@/components/SiteHeader";

type AnimePageProps = {
  params: Promise<{ id: string }>;
};

async function AnimeDetailRoute({ params }: AnimePageProps) {
  const { id } = await params;
  const animeId = Number(id);

  if (!Number.isSafeInteger(animeId) || animeId < 1) notFound();

  return <AnimeDetail animeId={animeId} />;
}

export default function AnimePage(props: AnimePageProps) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-14">
        <Suspense fallback={<AnimeDetailSkeleton />}>
          <AnimeDetailRoute params={props.params} />
        </Suspense>
      </main>
    </>
  );
}

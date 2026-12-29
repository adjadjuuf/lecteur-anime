export type Anime = {
  id: number;
  title: string;
  englishTitle: string | null;
  image: string | null;
  score: number | null;
  episodes: number | null;
  type: string | null;
  genres: string[];
};

export type AnimeCatalog = {
  anime: Anime[];
  featuredCharacterImage: string | null;
};

export type AnimeTrailer = {
  id: string;
  site: "youtube" | "dailymotion";
};

export type AnimeDetails = Anime & {
  bannerImage: string | null;
  description: string | null;
  season: string | null;
  seasonYear: number | null;
  source: string | null;
  status: string | null;
  studios: string[];
  trailer: AnimeTrailer | null;
};

type JsonRecord = Record<string, unknown>;
type GraphQLVariables = Record<string, string | number>;

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const MEDIA_FIELDS = `
  id
  title {
    romaji
    english
  }
  coverImage {
    extraLarge
    large
  }
  averageScore
  episodes
  format
  genres
`;

function isRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null;
}

function readImage(value: unknown): string | null {
  if (!isRecord(value)) return null;

  if (typeof value.extraLarge === "string") return value.extraLarge;
  return typeof value.large === "string" ? value.large : null;
}

function readGenres(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return value.filter((genre): genre is string => typeof genre === "string");
}

function readDescription(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const description = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/(\*\*|__|~~|`)(.*?)\1/g, "$2")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/(^|\s)\*(?=\S)/gm, "$1\n\n")
    .replace(/\*(?=\s|$)/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return description || null;
}

function readTrailer(value: unknown): AnimeTrailer | null {
  if (!isRecord(value)) return null;

  const id = typeof value.id === "string" ? value.id : null;
  const site = typeof value.site === "string" ? value.site.toLowerCase() : null;
  if (
    !id ||
    !/^[a-zA-Z0-9_-]{1,64}$/.test(id) ||
    (site !== "youtube" && site !== "dailymotion")
  ) {
    return null;
  }

  return { id, site };
}

function readStudios(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.nodes)) return [];

  return value.nodes.flatMap((studio) =>
    isRecord(studio) && typeof studio.name === "string" ? [studio.name] : [],
  );
}

function parseAnime(value: unknown): Anime | null {
  if (!isRecord(value) || typeof value.id !== "number" || !isRecord(value.title)) {
    return null;
  }

  const romajiTitle = typeof value.title.romaji === "string" ? value.title.romaji : null;
  const englishTitle = typeof value.title.english === "string" ? value.title.english : null;
  const title = romajiTitle || englishTitle;
  if (!title) return null;

  const averageScore =
    typeof value.averageScore === "number" &&
    Number.isFinite(value.averageScore) &&
    value.averageScore >= 0 &&
    value.averageScore <= 100
      ? value.averageScore / 10
      : null;

  return {
    id: value.id,
    title,
    englishTitle,
    image: readImage(value.coverImage),
    score: averageScore,
    episodes: typeof value.episodes === "number" ? value.episodes : null,
    type: typeof value.format === "string" ? value.format : null,
    genres: readGenres(value.genres),
  };
}

function parseAnimeDetails(value: unknown): AnimeDetails | null {
  if (!isRecord(value)) return null;

  const anime = parseAnime(value);
  if (!anime) return null;

  return {
    ...anime,
    bannerImage:
      typeof value.bannerImage === "string" ? value.bannerImage : null,
    description: readDescription(value.description),
    season: typeof value.season === "string" ? value.season : null,
    seasonYear:
      typeof value.seasonYear === "number" &&
      Number.isInteger(value.seasonYear)
        ? value.seasonYear
        : null,
    source: typeof value.source === "string" ? value.source : null,
    status: typeof value.status === "string" ? value.status : null,
    studios: readStudios(value.studios),
    trailer: readTrailer(value.trailer),
  };
}

async function requestAniList(
  query: string,
  variables: GraphQLVariables,
  signal: AbortSignal,
): Promise<JsonRecord> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (!response.ok) {
    throw new Error(
      response.status === 429
        ? "AniList reçoit trop de demandes en ce moment. Réessaie dans un instant."
        : `Impossible de charger les anime depuis AniList (erreur ${response.status}).`,
    );
  }

  const payload: unknown = await response.json();
  if (!isRecord(payload)) {
    throw new Error("La réponse d’AniList n’a pas le format attendu.");
  }

  if (Array.isArray(payload.errors) && payload.errors.length > 0) {
    const firstError = payload.errors[0];
    const message =
      isRecord(firstError) && typeof firstError.message === "string"
        ? firstError.message
        : "La requête GraphQL a échoué.";
    throw new Error(`AniList : ${message}`);
  }

  if (!isRecord(payload.data)) {
    throw new Error("AniList n’a pas renvoyé les données attendues.");
  }

  return payload.data;
}

export async function fetchAnime(
  query: string,
  signal: AbortSignal,
  pageSize = 8,
): Promise<AnimeCatalog> {
  const perPage = Math.min(Math.max(Math.floor(pageSize), 1), 50);
  const request: { query: string; variables: GraphQLVariables } = query
    ? {
        query: `query SearchAnime($search: String) {
          Page(page: 1, perPage: ${perPage}) {
            media(search: $search, type: ANIME, sort: SEARCH_MATCH, isAdult: false) {
              ${MEDIA_FIELDS}
            }
          }
        }`,
        variables: { search: query },
      }
    : {
        query: `query TrendingAnime {
          Page(page: 1, perPage: ${perPage}) {
            media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
              ${MEDIA_FIELDS}
            }
          }
          featuredCharacter: Character(search: "Violet Evergarden", sort: FAVOURITES_DESC) {
            image {
              large
            }
          }
        }`,
        variables: {},
      };

  const data = await requestAniList(request.query, request.variables, signal);
  const page = data.Page;
  if (!isRecord(page) || !Array.isArray(page.media)) {
    throw new Error("AniList n’a pas renvoyé la liste d’anime attendue.");
  }

  const featuredCharacter = data.featuredCharacter;

  return {
    anime: page.media.flatMap((item) => {
      const anime = parseAnime(item);
      return anime ? [anime] : [];
    }),
    featuredCharacterImage: isRecord(featuredCharacter)
      ? readImage(featuredCharacter.image)
      : null,
  };
}

export async function fetchAnimeDetails(
  id: number,
  signal: AbortSignal,
): Promise<AnimeDetails | null> {
  const data = await requestAniList(
    `query AnimeDetails($id: Int!) {
      Media(id: $id, type: ANIME, isAdult: false) {
        ${MEDIA_FIELDS}
        bannerImage
        description(asHtml: false)
        season
        seasonYear
        source
        status
        trailer {
          id
          site
        }
        studios(isMain: true) {
          nodes {
            name
          }
        }
      }
    }`,
    { id },
    signal,
  );

  if (data.Media === null) return null;

  const anime = parseAnimeDetails(data.Media);
  if (!anime) {
    throw new Error("AniList n’a pas renvoyé une fiche d’anime valide.");
  }

  return anime;
}

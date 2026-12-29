# Sama Anime

Application de découverte d'anime construite avec Next.js, React et TypeScript, connectée à l'API GraphQL d'AniList.

L'accueil met en avant les tendances AniList et une sélection éditoriale de secours si l'API est indisponible. Le catalogue interne permet de rechercher un titre et de filtrer les résultats par genre. Les favoris sont enregistrés localement dans le navigateur. Les affiches et le portrait de Violet Evergarden proviennent d'AniList.
Chaque anime ouvre une fiche dédiée avec son synopsis, son score, ses informations et sa bande-annonce lorsque AniList en fournit une.

## Prérequis

- Node.js 20.9 ou supérieur
- npm

## Démarrer en développement

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Vérifications

```bash
npm run lint
npm run build
```

## Structure

- `src/app/` : routes et styles globaux avec l'App Router de Next.js.
- `src/app/page.tsx` : accueil et tendances.
- `src/app/catalogue/page.tsx` : catalogue, recherche et filtres par genre.
- `src/app/anime/[id]/page.tsx` : fiche anime, synopsis et bande-annonce.
- `src/app/favoris/page.tsx` : collection de favoris locale.
- `src/lib/anilist.ts` : requêtes GraphQL et normalisation des anime AniList.
- `src/lib/use-favorites.ts` : stockage local et synchronisation des favoris.


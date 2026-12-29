---
name: direction-visuelle-projet
description: Définit et applique la direction visuelle du lecteur d’anime Anima, en s’inspirant des composants Flowbite et des usages de navigation d’Anime Sama et FR Anime.
---

# Direction visuelle du projet Anima

Utilise cette compétence pour concevoir ou modifier l’interface du lecteur d’anime. Le produit est une application Next.js, React et TypeScript qui s’appuie sur Jikan. Son périmètre comprend l’accueil (tendances et recherche), les résultats filtrables par genre, les fiches anime (synopsis, score et bande-annonce) et les favoris enregistrés localement.

## Références et intention

- **Flowbite** : référence principale pour des composants cohérents, lisibles et pratiques, une hiérarchie claire, des contrôles familiers et une approche responsive. Réutilise les composants et conventions déjà présents dans le projet avant d’en ajouter.
- **Anime Sama et FR Anime** : références de contexte pour les usages d’un catalogue et d’un lecteur d’anime : accès rapide aux séries, découverte par catalogue, importance des visuels et parcours direct vers une fiche ou un visionnage.
- Combine ces références pour créer une identité propre à Anima. Ne reproduis pas à l’identique la mise en page, le logo, les éléments de marque, les textes ou les visuels de ces sites.

## Direction visuelle

- Privilégie une interface sombre, cinématographique et confortable pour parcourir des affiches : fond bleu-noir ou anthracite, surfaces distinctes, texte clair et contraste suffisant.
- Utilise une seule couleur d’accent vive pour les actions principales et les états sélectionnés. Réserve les couleurs d’état (succès, erreur, avertissement) à leur sens fonctionnel.
- Fais des affiches et des visuels d’anime les points focaux. Garde des proportions cohérentes, des recadrages maîtrisés et des libellés lisibles; prévois un état de remplacement si une image manque.
- Établis une hiérarchie simple : navigation, titre de page, recherche ou filtres, contenu principal, puis actions secondaires. Les zones denses doivent rester scannables.
- Favorise des espacements réguliers, des bordures discrètes et des rayons de coin cohérents. Évite les effets décoratifs qui concurrencent les affiches ou les informations.
- Garde les actions évidentes : rechercher, filtrer, ouvrir une fiche, lancer une bande-annonce et ajouter ou retirer un favori. Les états actif, survolé, désactivé et chargement doivent être perceptibles.

## Adaptation par écran

- **Accueil** : mets la recherche et les tendances au premier plan; organise les anime en sections faciles à parcourir.
- **Résultats** : rends les filtres par genre faciles à trouver et à utiliser, sans masquer la grille de résultats.
- **Fiche anime** : donne la priorité au titre, à l’affiche, au synopsis et au score; présente la bande-annonce et le favori comme des actions clairement identifiables.
- **Favoris** : rends la collection enregistrée immédiatement reconnaissable et prévois un état vide utile qui permet de retourner à la découverte.
- **Mobile** : conserve les fonctions principales sans débordement horizontal; adapte les grilles, la navigation et les contrôles tactiles à l’écran disponible.

## Règles d’implémentation

- Avant de modifier l’interface, inspecte les styles, composants et dépendances existants. Respecte les conventions du dépôt et utilise les composants Flowbite déjà installés, le cas échéant; ne suppose pas qu’une dépendance est disponible.
- Réutilise les composants et les jetons visuels existants. Si un nouveau style récurrent est nécessaire, exprime-le de façon cohérente plutôt que de multiplier les valeurs isolées.
- Préserve le comportement fonctionnel, les types, les données Jikan et le stockage local des favoris. Ne remplace pas une fonctionnalité par une maquette visuelle.
- Assure l’accessibilité : structure sémantique, libellés pour les contrôles, navigation au clavier, focus visible, contrastes lisibles et alternatives textuelles pertinentes.
- Gère explicitement les états de chargement, d’absence de résultats, d’erreur et de contenu manquant lorsqu’ils sont concernés par le changement.
- Vérifie le rendu aux tailles d’écran pertinentes et lance les vérifications ciblées déjà prévues par le projet.
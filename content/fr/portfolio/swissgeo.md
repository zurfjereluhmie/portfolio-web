---
image: "portfolio/swissgeo/cover.png"
title: "SWISSGEO"
description: "Développement du nouveau visualiseur de cartes de la Confédération suisse : les géodonnées fédérales et cantonales en un seul endroit"
date: 2026-11-17
gallery-slug: "swissgeo"
tags: "Full-stack, Géospatial, Vue / Nuxt, TypeScript"
---

# {{ $doc.title }}

::AppMdLinks{:links='["https://www.swissgeo.ch/", "https://info.swissgeo.ch/fr/swissgeo-fr", "https://github.com/swissgeo/web-portal"]'}
::

## TL;DR

**Ce que c'est :** La nouvelle géoplateforme suisse, un portail web open-source pour rechercher, explorer et combiner les géodonnées de la Confédération et des cantons.

**Le problème :** Les géodonnées officielles suisses sont réparties sur plusieurs plateformes, comme map.geo.admin.ch, geodienste.ch et geocat.ch. Il faut savoir où chercher avant même de pouvoir commencer.

**Ma contribution :** Je contribue activement au projet depuis avril 2026, avec plus de 110 pull requests intégrées qui touchent à l'interface, au partage d'état, à l'import de données, aux tests et à l'observabilité.

---

> **Note :** SWISSGEO a été mis en ligne le 17 novembre 2026 en **version « early access »**. Les nouveaux outils sont [activés progressivement](https://info.swissgeo.ch/en/geoplatform-outlook) : une partie du travail décrit ci-dessous est donc déjà développée, mais pas encore disponible en production.

---

## Un seul endroit pour les géodonnées suisses

En Suisse, les cartes sont une infrastructure publique. On les utilise pour préparer une randonnée, consulter une zone à bâtir ou évaluer un danger naturel. SWISSGEO est le fruit d'une collaboration entre la Confédération, les cantons et des organisations partenaires, avec un objectif simple : rendre toutes ces données accessibles en un seul endroit.

Je travaille sur le **portail web**, l'application que l'on découvre en ouvrant [swissgeo.ch](https://www.swissgeo.ch/). Il est développé de manière ouverte, sous licence BSD-3-Clause, avec une dizaine d'autres contributeurs.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["dark.png"]' :imagesAlt='["Le visualiseur SWISSGEO en mode sombre, avec les classes de pente autour de Zermatt"]'}
::

## Ce que j'ai réalisé

### La page d'accueil et l'interface de la carte

J'ai développé la page d'accueil, de la bannière avec sa barre de recherche jusqu'aux cartes menant au visualiseur, au catalogue et au portail d'information. On peut y chercher un lieu, une couche ou même des coordonnées brutes, et arriver directement au bon endroit sur la carte.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["home.png", "cards.png"]' :imagesAlt='["Page d’accueil de SWISSGEO", "Cartes et pied de page de la page d’accueil"]'}
::

Sur la carte elle-même, j'ai travaillé sur une bonne partie de ce qui l'entoure : la barre supérieure, la barre d'outils à droite, le pied de page et le sélecteur de fond de carte. Chaque élément a été développé à partir des maquettes Figma, puis affiné grâce aux retours de l'équipe UX.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["background.png"]' :imagesAlt='["Sélecteur de fond de carte avec les images aériennes activées"]'}
::

### Partager une carte

Partager une carte semble se résumer à copier une URL. En pratique, le lien doit tout restaurer : la position, les couches, leur ordre, leur opacité et même les dessins de l'utilisateur.

J'ai implémenté ce partage d'état entre le portail et son service backend. Les types TypeScript et les validateurs Zod sont générés à partir du schéma OpenAPI : les réponses de l'API sont ainsi **validées à l'exécution** avant d'atteindre la carte. J'ai également développé l'interface de partage et une première version de la **vue intégrée**, qui permet d'insérer une carte dans son propre site web.

Les dessins demandent plus d'attention, car un lien peut donner un accès en lecture seule ou en édition. Si un dessin n'existe plus, les autres sont tout de même restaurés et l'utilisateur est informé de celui qui manque.

### Importer ses propres données

J'ai étendu l'outil d'import avec la prise en charge du GeoTIFF, depuis un fichier local ou une URL, et rendu possible la reprise des dessins de l'ancien visualiseur.

Accepter des fichiers externes, c'est aussi ne pas leur faire confiance. J'ai ajouté l'assainissement du HTML externe avec DOMPurify, ainsi que des limites de taille de fichier, y compris un contrôle _après_ décompression pour les archives KMZ.

### Profil altimétrique

J'ai implémenté le package de profil altimétrique : un graphique qui affiche l'altitude le long d'une ligne, relié à la carte. Survoler le graphique déplace un marqueur à la position correspondante sur le terrain.

## Livrer sereinement

Une plateforme publique ne peut pas attendre que chaque fonctionnalité soit terminée, ni exposer celles qui ne le sont qu'à moitié. Pour y répondre, j'ai créé un composable de **feature flags** qui détermine les outils actifs dans chaque environnement. Les développeurs peuvent modifier un flag localement, et TypeScript déduit tous les noms valides directement de la configuration :

```ts
type FlagPaths<T> = {
  [K in keyof T & string]: T[K] extends boolean ? K : `${K}.${FlagPaths<T[K]>}`;
}[keyof T & string];

isEnabled("tools.enableShare"); // ✅
isEnabled("tools.enableShaer"); // ❌ ne compile pas
```

C'est ce qui a permis de mettre le portail en ligne avec ses fonctionnalités essentielles, pendant que les suivantes étaient encore en développement.

### La qualité qui ne se voit pas

Certaines de mes contributions sont invisibles pour les utilisateurs, mais comptent tout autant pour l'équipe :

-   **Tests** : des tests unitaires sur les packages du monorepo, avec une première campagne qui a fait passer la couverture du package de carte de 14 % à 59 %, puis des tests d'intégration mobiles avec Playwright.
-   **Observabilité** : traces, métriques et logs côté serveur avec OpenTelemetry, mis en place avec un autre membre de l'équipe.
-   **Cohérence du code** : migration de l'ensemble du monorepo vers une configuration Prettier commune, et règles de lint TypeScript plus strictes.

## Stack technique

-   [Nuxt](https://nuxt.com/) et [Vue.js](https://vuejs.org/) avec TypeScript, Pinia et Nuxt UI.
-   [OpenLayers](https://openlayers.org/) et proj4 pour la carte et les systèmes de coordonnées suisses.
-   [Tailwind CSS](https://tailwindcss.com/) pour le style, en mode clair et sombre.
-   [Zod](https://zod.dev/) et Hey API pour les types et validateurs générés depuis OpenAPI.
-   [Vitest](https://vitest.dev/) et [Playwright](https://playwright.dev/) pour les tests.
-   [Turborepo](https://turborepo.dev/) et pnpm pour le monorepo.
-   [OpenTelemetry](https://opentelemetry.io/) pour l'observabilité.

## Et la suite ?

Le lancement n'est qu'une première étape. Le partage, l'import, le dessin et la version mobile figurent sur la feuille de route officielle, et je continue de contribuer au projet. Vous pouvez essayer la plateforme sur [swissgeo.ch](https://www.swissgeo.ch/) ou suivre son développement sur [GitHub](https://github.com/swissgeo/web-portal).

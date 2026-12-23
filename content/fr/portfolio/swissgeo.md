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

**Ma contribution :** En tant qu'ingénieur full-stack sur le portail web, je travaille sur des fonctionnalités allant de l'interface au serveur, jusqu'aux tests end-to-end. Celle dont je suis le plus fier est le **partage d'état**, qui transforme une carte complète en un lien court.

---

> **Note :** SWISSGEO a été mis en ligne le 17 novembre 2026 en **version « early access »**. Les nouveaux outils sont [activés progressivement](https://info.swissgeo.ch/en/geoplatform-outlook) : certaines des fonctionnalités décrites ci-dessous sont donc développées, mais pas encore disponibles en production.

---

## Un seul endroit pour les géodonnées suisses

En Suisse, les cartes sont une infrastructure publique. On les utilise pour préparer une randonnée, consulter une zone à bâtir ou évaluer un danger naturel. SWISSGEO est le fruit d'une collaboration entre la Confédération, les cantons et des organisations partenaires, avec un objectif simple : rendre toutes ces données accessibles en un seul endroit.

Je travaille sur le **portail web**, l'application que l'on découvre en ouvrant [swissgeo.ch](https://www.swissgeo.ch/). Il est développé de manière ouverte, sous licence BSD-3-Clause.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["dark.png"]' :imagesAlt='["Le visualiseur SWISSGEO en mode sombre, avec les classes de pente autour de Zermatt"]'}
::

## Partager une carte, c'est plus que copier une URL

Imaginez que vous venez de passer dix minutes à préparer une carte : la bonne région, trois couches dans un ordre précis, dont une à moitié transparente, une date dans le passé et quelques dessins par-dessus. Vous envoyez le lien à une autre personne, et elle devrait voir **exactement la même carte**.

Tout mettre dans l'URL la rendrait interminable. Le portail enregistre donc l'état de la carte via un service dédié et reçoit un court identifiant en retour. Le lien ne contient que cet identifiant.

### De l'interface à l'API

J'ai connecté le portail à ce service, du panneau de partage jusqu'aux routes serveur de l'application Nuxt :

-   **Interface :** Le lien suit la carte pendant que l'utilisateur continue de la modifier. Les mises à jour sont regroupées et une requête devenue obsolète est annulée, si bien qu'une ancienne réponse ne peut jamais remplacer un lien plus récent.
-   **Serveur :** Le navigateur ne communique jamais directement avec le service d'état. Les routes serveur font l'intermédiaire et vérifient chaque réponse avant de la transmettre.
-   **Contrat :** Les types TypeScript et les validateurs Zod sont tous deux générés à partir du schéma OpenAPI du service. Il n'y a pas de seconde définition à maintenir à la main, et une réponse inattendue est arrêtée au niveau du serveur au lieu de casser la carte.
-   **Tests end-to-end :** Une suite de tests écrite en Python avec Playwright crée un lien, l'ouvre et vérifie que la position et les couches sont correctement restaurées.

### Qui a le droit de modifier ?

Les dessins ont été la partie la plus intéressante, car ils ont un propriétaire. La personne qui crée un dessin détient une clé secrète qui lui permet de le modifier. Si cette clé se retrouve dans le lien partagé, tous ceux qui le reçoivent peuvent modifier le dessin.

Le choix sûr devait donc être celui par défaut. La clé est retirée avant l'enregistrement de l'état, sauf si l'utilisateur décide explicitement de partager les droits de modification :

```ts
const stateToShare = drawingEditable
  ? state
  : withoutDrawingAdminId(state);
```

La même attention s'applique à l'ouverture du lien. La clé est d'abord vérifiée et, si elle n'est plus valide, le dessin s'ouvre en lecture seule.

### Quand il manque quelque chose

Un lien peut être ouvert des mois plus tard, alors qu'une partie de son contenu n'existe plus. Afficher une page d'erreur à cause d'un seul dessin supprimé serait frustrant : tout ce qui peut être restauré l'est, et l'utilisateur est informé du dessin introuvable.

Une petite décision que j'aime bien : **la langue ne fait pas partie du lien**. Si je prépare une carte en français et que je l'envoie à une personne qui travaille en allemand, elle devrait voir ma carte dans sa propre langue.

Le même mécanisme alimente la **vue intégrée**, qui permet à chacun d'insérer sa carte dans son propre site web.

## Ne jamais faire confiance à un fichier importé

SWISSGEO permet aussi aux utilisateurs d'apporter leurs propres données et de les afficher à côté des couches officielles. J'ai travaillé sur l'import de fichiers locaux comme le KML, le GPX, le GeoJSON ou le GeoTIFF, ainsi que sur la reprise des dessins de l'ancien visualiseur.

Pour une plateforme publique, tout contenu externe est un risque potentiel :

-   Les fichiers sont vérifiés avant d'être ajoutés. Un fichier corrompu ou non pris en charge affiche un message clair et laisse la carte intacte.
-   Les dessins ne peuvent être chargés que depuis une liste de domaines approuvés.
-   Le HTML externe est assaini avec DOMPurify, et une règle de lint interdit désormais par défaut l'affichage de HTML brut. Une future erreur est ainsi détectée pendant le développement, et non par un utilisateur.

## Mettre en ligne avec des fonctionnalités inachevées

Une plateforme publique ne peut pas attendre que chaque fonctionnalité soit terminée, ni exposer celles qui ne le sont qu'à moitié. Pour y répondre, j'ai créé un composable de **feature flags** qui détermine les outils actifs dans chaque environnement, avec un petit panneau permettant aux développeurs de les activer ou de les désactiver localement.

Je voulais aussi qu'une faute de frappe dans le nom d'un flag soit impossible à manquer. TypeScript déduit donc tous les noms valides directement de la configuration :

```ts
type FlagPaths<T> = {
  [K in keyof T & string]: T[K] extends boolean
    ? K
    : `${K}.${FlagPaths<T[K]>}`;
}[keyof T & string];

isEnabled("tools.enableShare"); // ✅
isEnabled("tools.enableShaer"); // ❌ ne compile pas
```

Le portail a ainsi pu être mis en ligne avec ses fonctionnalités essentielles, pendant que les suivantes étaient encore développées dans la même base de code. Avec un autre membre de l'équipe, j'ai également mis en place **OpenTelemetry** côté serveur, car une fois une application publique, il faut pouvoir comprendre ce qui se passe en production.

## La première chose que l'on voit

J'ai également développé la page d'accueil, à partir des maquettes Figma. Sa barre de recherche accepte un lieu, une couche ou même des coordonnées brutes, et amène l'utilisateur directement au bon endroit sur la carte.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["home.png", "cards.png"]' :imagesAlt='["Page d’accueil de SWISSGEO", "Cartes et pied de page de la page d’accueil"]'}
::

## Stack technique

-   [Nuxt](https://nuxt.com/), [Vue.js](https://vuejs.org/) et TypeScript, pour l'interface comme pour les routes serveur.
-   [OpenLayers](https://openlayers.org/) pour la carte.
-   [Zod](https://zod.dev/) et [Hey API](https://heyapi.dev/) pour les types et validateurs générés depuis OpenAPI.
-   [Vitest](https://vitest.dev/) et [Playwright](https://playwright.dev/) pour les tests unitaires, d'intégration et end-to-end.
-   [OpenTelemetry](https://opentelemetry.io/) pour l'observabilité.

## Et la suite ?

Le lancement n'est qu'une première étape, et je continue de contribuer au projet. Vous pouvez essayer la plateforme sur [swissgeo.ch](https://www.swissgeo.ch/) ou suivre son développement sur [GitHub](https://github.com/swissgeo/web-portal).

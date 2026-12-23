---
image: "portfolio/datagrandest-assistant/cover.png"
title: "Assistant DataGrandEst"
description: "Un assistant IA qui aide à trouver des données publiques en posant simplement la question, et qui demande des précisions quand elle n'est pas assez claire"
date: 2026-12-01
gallery-slug: "datagrandest-assistant"
tags: "IA / LLMs, RAG, Python, Géospatial"
---

# {{ $doc.title }}

::AppMdLinks{:links='["https://www.datagrandest.fr/datahub/", "https://www.linkedin.com/pulse/trouver-une-donn%C3%A9e-en-posant-simplement-la-question-de-pierre-laulhe-idpqe/"]'}
::

_« Où trouver les déchetteries autour de chez moi ? »_

La question est simple, et la réponse existe. Elle se trouve quelque part parmi les plus de 8 000 jeux de données de [DataGrandEst](https://www.datagrandest.fr), la plateforme de données ouvertes de la région Grand Est. Mais pour la trouver avec une barre de recherche classique, il faut connaître le bon mot-clé, le nom de l'organisme qui publie la donnée ou le sigle qu'il utilise. La plupart des gens savent seulement ce dont ils ont besoin.

Depuis le 1er décembre 2026, ils peuvent poser la question telle quelle. Un assistant intégré à la plateforme cherche pour eux, répond en langage courant et renvoie vers les jeux de données correspondants.

## Mon rôle dans le projet

Une première version du chatbot existait déjà lorsque j'ai rejoint le projet en janvier 2026. Elle savait chercher, mais traitait chaque message de la même manière. J'ai repensé son cœur pour qu'il puisse **décider quoi faire d'une question**, puis j'ai travaillé sur la qualité de la recherche, sur une deuxième source de connaissances et sur la façon de mesurer les résultats. Le tout en équipe, dans un petit groupe.

Le meilleur moyen d'expliquer son fonctionnement est de suivre notre question sur les déchetteries.

## Le parcours d'une question

### D'abord, comprendre ce qui est demandé

Tous les messages ne sont pas des recherches. Certaines personnes disent bonjour, d'autres demandent ce que l'assistant sait faire, et d'autres encore tentent une question sans aucun rapport avec la plateforme.

L'assistant commence donc par choisir un chemin : chercher, poursuivre la conversation, expliquer ce qu'il sait faire ou indiquer poliment que le sujet sort de son périmètre. Cela ressemble à un détail, mais c'est ce qui l'empêche de lancer une recherche, et d'inventer une réponse, pour une question à laquelle il ne devrait pas répondre du tout.

Pour une vraie recherche, la question est ensuite décomposée en un sujet, un lieu et une période. Ici, le sujet est clair. Le lieu l'est moins : « autour de chez moi » ne nous apprend pas grand-chose.

### Ensuite, chercher de deux façons à la fois

J'ai mis en place une **recherche hybride**, qui combine deux approches aux défauts opposés :

-   **La recherche par le sens :** la question est transformée en vecteur, puis comparée à ceux des jeux de données. C'est ainsi que l'assistant sait qu'une « vue aérienne » et une « orthophotographie » désignent la même chose. Mais elle peut passer à côté d'un nom exact ou d'un code.
-   **La recherche par les mots :** Elasticsearch cherche les termes de la question dans plusieurs champs à la fois, et chaque champ a son propre poids. Une correspondance dans le titre compte plus que dans les mots-clés ou l'organisme, qui comptent eux-mêmes plus que la description. Une expression exacte dans le titre ou une période qui correspond apporte un bonus. Elle est précise sur les noms et les codes, mais moins à l'aise avec les synonymes.

Lancer les deux est la partie facile. La difficulté est de **les combiner**, car leurs scores ne mesurent pas la même chose et ne peuvent pas simplement être additionnés. J'ai utilisé une **Reciprocal Rank Fusion** pondérée, qui ignore les scores et ne regarde que les positions. Chaque jeu de données gagne des points selon son rang dans chaque liste, et chaque liste a son propre poids. Un jeu de données jugé pertinent par les deux recherches remonte ainsi naturellement en tête.

On obtient une courte liste de bons candidats, mais pas encore une réponse. Un modèle de langage les relit donc, les compare à la question d'origine et ne garde que ceux qui y répondent vraiment.

### Et demander, plutôt que deviner

C'est l'étape qui change le plus l'expérience. Plusieurs territoires publient l'emplacement de leurs déchetteries. La solution de facilité serait de tout lister et de laisser l'utilisateur faire le tri. À la place, l'assistant s'interrompt, explique ce qu'il a trouvé et **demande quelle zone intéresse l'utilisateur**. Une fois la réponse obtenue, il reprend là où il s'était arrêté.

::AppGallery{baseUrl="/img/portfolio/datagrandest-assistant" :imagesUrl='["clarification.png"]' :imagesAlt='["L’assistant demande de quel territoire il s’agit, puis trouve le jeu de données de Strasbourg"]'}
::

Une recherche peut prendre quelques secondes. J'ai donc aussi fait en sorte que l'assistant montre ce qu'il est en train de faire. Avec la réponse, il affiche la requête qu'il a réellement utilisée. Si le résultat n'est pas celui attendu, on peut voir comment la question a été comprise.

## Parler la langue du territoire

L'administration publique a son propre vocabulaire. Un utilisateur peut écrire « PLU » alors que le jeu de données parle d'un « plan local d'urbanisme », ou l'inverse. Un modèle de langage connaît une partie de ces sigles, et se trompe parfois sur les autres avec beaucoup d'assurance.

Mieux valait ne pas dépendre de sa mémoire. J'ai donc ajouté un dictionnaire que l'assistant consulte avant de chercher, et que l'équipe a ensuite enrichi avec les termes de la plateforme. La même idée s'applique aux lieux et aux dates : le numéro d'un département est relié à son nom, et une question sur deux années différentes devient deux recherches, pour qu'une année ne masque pas l'autre.

Les utilisateurs ne sont pas non plus limités au français. Les testeurs ont même posé une question en alsacien : l'assistant l'a comprise, a cherché dans le catalogue et a répondu en français, comme les données sur lesquelles il s'appuie.

## Au-delà du catalogue

Les utilisateurs ne cherchent pas uniquement des données. Ils veulent aussi savoir quels services propose la plateforme ou en quoi consiste un projet. Ces informations se trouvaient sur le site web, pas dans le catalogue.

J'ai développé le pipeline qui apporte ce contenu à l'assistant. Le principal défi n'était pas de l'importer une fois, mais de **le garder juste dans le temps**. Seules les pages modifiées sont retraitées, une page supprimée disparaît des réponses et, si le site est momentanément indisponible, l'assistant conserve ce qu'il sait déjà.

L'utilisateur n'a pas à choisir entre les deux sources. L'assistant le fait pour lui et donne les liens vers les pages utilisées.

::AppGallery{baseUrl="/img/portfolio/datagrandest-assistant" :imagesUrl='["sources.png"]' :imagesAlt='["Une réponse basée sur le contenu du site web, et une question posée en alsacien, avec une réponse en français"]'}
::

## Comment savoir si c'est mieux ?

Avec un modèle de langage, modifier une phrase dans une instruction peut corriger une question et en casser dix autres sans que personne ne le remarque. Essayer quelques exemples à la main et avoir l'impression que « c'est mieux » ne suffit pas.

Nous avons donc traité la qualité comme n'importe quelle autre partie du logiciel : avec des tests. J'ai étendu les évaluations du projet, qui rejouent une série de questions et comparent deux versions de l'assistant sur la même base. La recherche hybride, par exemple, a été adoptée parce qu'elle trouvait plus souvent le bon jeu de données, et non parce qu'elle était séduisante sur le papier. J'ai aussi ajouté des évaluations dédiées aux sigles, aux départements et au contenu du site web.

Les questions posées par les testeurs de DataGrandEst font également partie de ces évaluations. Une erreur qu'ils signalent devient un cas que nous continuons à vérifier.

## Ce que j'en retiens

L'IA n'est qu'une partie d'un assistant IA. L'essentiel de mon travail s'est trouvé autour : préparer des données propres, donner au modèle une tâche précise et limitée à chaque étape, et vérifier ce qui en sort.

Et un bon assistant n'est pas celui qui a toujours une réponse. Sur une plateforme publique, une mauvaise réponse coûte plus cher qu'une question, ou qu'un honnête « je ne sais pas ».

## Technologies utilisées

-   [Python](https://www.python.org/) et [FastAPI](https://fastapi.tiangolo.com/) pour le backend.
-   [LangGraph](https://www.langchain.com/langgraph) pour orchestrer les étapes de l'assistant.
-   [Elasticsearch](https://www.elastic.co/elasticsearch) et [PostgreSQL](https://www.postgresql.org/) pour la recherche par le sens et par les mots.
-   [Phoenix](https://phoenix.arize.com/) pour les évaluations.
-   [Vue.js](https://vuejs.org/) pour le chat, intégré à une plateforme [geOrchestra](https://www.georchestra.org/).

Vous pouvez l'essayer sur le [DataHub de DataGrandEst](https://www.datagrandest.fr/datahub/) : c'est la bulle en bas à droite.

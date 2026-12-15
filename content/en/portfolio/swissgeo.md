---
image: "portfolio/swissgeo/cover.png"
title: "SWISSGEO"
description: "Building the new map viewer of the Swiss Confederation: federal and cantonal geodata in one place"
date: 2026-11-17
gallery-slug: "swissgeo"
tags: "Full-stack, Geospatial, Vue / Nuxt, TypeScript"
---

# {{ $doc.title }}

::AppMdLinks{:links='["https://www.swissgeo.ch/", "https://info.swissgeo.ch/en/swissgeo-the-swiss-geoplatform-is-now-live", "https://github.com/swissgeo/web-portal"]'}
::

## TL;DR

**What it is:** The new Swiss geoplatform, an open-source web portal to search, explore and combine the geodata of the Confederation and the cantons.

**The Problem:** Official Swiss geodata is spread across several platforms, such as map.geo.admin.ch, geodienste.ch and geocat.ch. Users have to know where to look before they can start looking.

**My contribution:** I have been an active contributor since April 2026, with more than 110 merged pull requests covering the interface, state sharing, data import, testing and observability.

---

> **Note:** SWISSGEO went live on 17 November 2026 as an **early-access version**. New tools are being [rolled out gradually](https://info.swissgeo.ch/en/geoplatform-outlook), so some of the work described below is already built but not yet enabled in production.

---

## One place for Switzerland's geodata

In Switzerland, maps are public infrastructure. People use them to plan a hike, check a building zone or assess a natural hazard. SWISSGEO is the result of a collaboration between the Confederation, the cantons and partner organisations, and its goal is simple: make all this data accessible in one place.

I work on the **web portal**, the application that users see when they open [swissgeo.ch](https://www.swissgeo.ch/). It is developed in the open, under a BSD-3-Clause license, with some ten other contributors.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["dark.png"]' :imagesAlt='["SWISSGEO map viewer in dark mode, showing slope classes around Zermatt"]'}
::

## What I worked on

### The landing page and the map interface

I built the landing page, from the hero with its search bar to the cards leading to the map, the catalogue and the information portal. A user can search for a place, a layer or even raw coordinates, and land directly at the right spot on the map.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["home.png", "cards.png"]' :imagesAlt='["SWISSGEO landing page", "Cards and footer of the landing page"]'}
::

On the map itself, I worked on much of what surrounds it: the top bar, the toolbar on the right, the footer and the background selector. Each one was implemented from the Figma designs, then refined with the feedback of the UX team.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["background.png"]' :imagesAlt='["Background selector with aerial imagery enabled"]'}
::

### Sharing a map

Sharing a map sounds like copying a URL. In practice, the link has to restore everything: the position, the layers, their order, their opacity and even the user's drawings.

I implemented this state sharing between the portal and its backend service. The TypeScript types and the Zod validators are generated from the OpenAPI schema, so what comes back from the API is **validated at runtime** before it reaches the map. I also built the share interface and a first version of the **embedded view**, which lets anyone integrate a map into their own website.

Drawings need more care, as a link can give either read-only or edit access. If a drawing no longer exists, the others are still restored and the user is told which one is missing.

### Importing your own data

I extended the import tool with GeoTIFF support, from a local file or a URL, and made it possible to bring in drawings from the previous map viewer.

Accepting external files also means not trusting them. I added HTML sanitization with DOMPurify for external content, as well as file size limits, including a check _after_ decompression for KMZ archives.

### Elevation profile

I implemented the elevation profile package: a chart showing the altitude along a line, linked to the map. Hovering over the chart moves a marker to the matching position on the terrain.

## Shipping safely

A public platform cannot wait for every feature to be finished, and it cannot expose half-finished ones either. To solve this, I created a **feature flag** composable that decides which tools are active in each environment. Developers can override a flag locally, and TypeScript derives every valid flag name from the configuration itself:

```ts
type FlagPaths<T> = {
  [K in keyof T & string]: T[K] extends boolean ? K : `${K}.${FlagPaths<T[K]>}`;
}[keyof T & string];

isEnabled("tools.enableShare"); // ✅
isEnabled("tools.enableShaer"); // ❌ does not compile
```

This is why the portal could go live with its core features, while the next ones were still being worked on.

### Quality you don't see

Some of my contributions are invisible to users, but they matter just as much to the team:

-   **Testing**: unit tests across the packages of the monorepo, with a first campaign that took the coverage of the map package from 14% to 59%, then mobile integration tests with Playwright.
-   **Observability**: server-side traces, metrics and logs with OpenTelemetry, set up with a colleague.
-   **Code consistency**: migration of the whole monorepo to a shared Prettier configuration, and stricter TypeScript lint rules.

## Tech stack

-   [Nuxt](https://nuxt.com/) and [Vue.js](https://vuejs.org/) with TypeScript, Pinia and Nuxt UI.
-   [OpenLayers](https://openlayers.org/) and proj4 for the map and the Swiss coordinate systems.
-   [Tailwind CSS](https://tailwindcss.com/) for styling, in light and dark mode.
-   [Zod](https://zod.dev/) and Hey API for types and validators generated from OpenAPI.
-   [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/) for testing.
-   [Turborepo](https://turborepo.dev/) and pnpm for the monorepo.
-   [OpenTelemetry](https://opentelemetry.io/) for observability.

## What's next

The launch is only a first milestone. Sharing, importing, drawing and the mobile version are on the official roadmap, and I am still contributing to the project. You can try the platform on [swissgeo.ch](https://www.swissgeo.ch/) or follow its development on [GitHub](https://github.com/swissgeo/web-portal).

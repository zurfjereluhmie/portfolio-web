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

**My contribution:** As a full-stack engineer on the web portal, I work on features from the interface to the server and the end-to-end tests. The one I am most proud of is **state sharing**, which turns a complete map into a short link.

---

> **Note:** SWISSGEO went live on 17 November 2026 as an **early-access version**. New tools are [rolled out gradually](https://info.swissgeo.ch/en/geoplatform-outlook), so some of the features described below are built but not yet enabled in production.

---

## One place for Switzerland's geodata

In Switzerland, maps are public infrastructure. People use them to plan a hike, check a building zone or assess a natural hazard. SWISSGEO is the result of a collaboration between the Confederation, the cantons and partner organisations, and its goal is simple: make all this data accessible in one place.

I work on the **web portal**, the application that users see when they open [swissgeo.ch](https://www.swissgeo.ch/). It is developed in the open, under a BSD-3-Clause license.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["dark.png"]' :imagesAlt='["SWISSGEO map viewer in dark mode, showing slope classes around Zermatt"]'}
::

## Sharing a map is more than copying a URL

Imagine you have spent ten minutes preparing a map: the right area, three layers in a specific order, one of them half transparent, a date in the past and a few drawings on top. You send the link to a colleague, and they should see **exactly the same map**.

Putting all of this in the URL would make it endless. Instead, the portal saves the state of the map through a dedicated service and gets a short identifier back. The link only carries that identifier.

### From the interface to the API

I connected the portal to this service, from the share panel to the server routes of the Nuxt application:

-   **Interface:** The link follows the map while the user is still working on it. Updates are grouped, and a request that has become outdated is cancelled, so an old response can never replace a newer link.
-   **Server:** The browser never talks to the state service directly. The server routes sit in between and check every response before passing it on.
-   **Contract:** The TypeScript types and the Zod validators are both generated from the OpenAPI schema of the service. There is no second definition to keep in sync by hand, and an unexpected response is stopped at the server instead of breaking the map.
-   **End-to-end tests:** A test suite written in Python with Playwright creates a link, opens it and checks that the position and the layers are restored correctly.

### Who is allowed to edit?

Drawings were the most interesting part, because they have an owner. The person who creates a drawing holds a secret key that allows them to modify it. If that key ends up in the shared link, everyone who receives it can edit the drawing.

So the safe choice had to be the default one. The key is removed before the state is saved, unless the user explicitly decides to share the editing rights:

```ts
const stateToShare = drawingEditable
  ? state
  : withoutDrawingAdminId(state);
```

The same care applies when the link is opened. The key is verified first, and if it is no longer valid, the drawing opens as read-only.

### When something is missing

A link can be opened months later, when part of its content no longer exists. Showing an error page because of one deleted drawing would be frustrating, so everything that can be restored is restored, and the user is told which drawing could not be found.

One small decision I like: **the language is not part of the link**. If I prepare a map in French and send it to someone who works in German, they should see my map in their own language.

The same mechanism powers the **embedded view**, which lets anyone integrate their map into their own website.

## Never trust an imported file

SWISSGEO also lets users bring their own data and display it next to the official layers. I worked on the import of local files such as KML, GPX, GeoJSON or GeoTIFF, and on bringing in drawings from the previous map viewer.

For a public platform, any external content is a potential risk:

-   Files are checked before they are added. A broken or unsupported file shows a clear message and leaves the map untouched.
-   Drawings can only be loaded from a list of approved domains.
-   External HTML is sanitized with DOMPurify, and a lint rule now forbids displaying raw HTML by default. A future mistake is caught during development, not by a user.

## Going live with unfinished features

A public platform cannot wait for every feature to be finished, and it cannot expose half-finished ones either. To solve this, I created a **feature flag** composable that decides which tools are active in each environment, with a small panel for developers to switch them on and off locally.

I also wanted a typo in a flag name to be impossible to miss, so TypeScript derives every valid name from the configuration itself:

```ts
type FlagPaths<T> = {
  [K in keyof T & string]: T[K] extends boolean
    ? K
    : `${K}.${FlagPaths<T[K]>}`;
}[keyof T & string];

isEnabled("tools.enableShare"); // ✅
isEnabled("tools.enableShaer"); // ❌ does not compile
```

Thanks to this, the portal could go live with its core features while the next ones were still being built in the same codebase. Together with a teammate, I also set up **OpenTelemetry** on the server, because once an application is public, you need to understand what is happening in production.

## The first thing people see

I also built the landing page, based on the Figma designs. Its search bar accepts a place, a layer or even raw coordinates, and takes the user directly to the right spot on the map.

::AppGallery{baseUrl="/img/portfolio/swissgeo" :imagesUrl='["home.png", "cards.png"]' :imagesAlt='["SWISSGEO landing page", "Cards and footer of the landing page"]'}
::

## Tech stack

-   [Nuxt](https://nuxt.com/), [Vue.js](https://vuejs.org/) and TypeScript, for both the interface and the server routes.
-   [OpenLayers](https://openlayers.org/) for the map.
-   [Zod](https://zod.dev/) and [Hey API](https://heyapi.dev/) for the types and validators generated from OpenAPI.
-   [Vitest](https://vitest.dev/) and [Playwright](https://playwright.dev/) for unit, integration and end-to-end tests.
-   [OpenTelemetry](https://opentelemetry.io/) for observability.

## What's next

The launch is only a first milestone, and I am still contributing to the project. You can try the platform on [swissgeo.ch](https://www.swissgeo.ch/) or follow its development on [GitHub](https://github.com/swissgeo/web-portal).

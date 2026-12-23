---
image: "portfolio/datagrandest-assistant/cover.png"
title: "DataGrandEst Assistant"
description: "An AI assistant that helps people find public data by simply asking for it, and asks back when the question is not clear enough"
date: 2026-12-01
gallery-slug: "datagrandest-assistant"
tags: "AI / LLMs, RAG, Python, Geospatial"
---

# {{ $doc.title }}

::AppMdLinks{:links='["https://www.datagrandest.fr/datahub/", "https://www.linkedin.com/pulse/trouver-une-donn%C3%A9e-en-posant-simplement-la-question-de-pierre-laulhe-idpqe/"]'}
::

_"Where can I find the recycling centres near me?"_

It is a simple question, and the answer exists. It is somewhere among the more than 8,000 datasets of [DataGrandEst](https://www.datagrandest.fr), the open data platform of the Grand Est region in France. But to find it with a classic search bar, you need to know the right keyword, the name of the organisation that publishes the data, or the acronym it uses. Most people only know what they need.

Since 1 December 2026, they can ask the question as it is. An assistant built into the platform searches for them, answers in plain language and links to the matching datasets.

## My part in it

A first version of the chatbot already existed when I joined the project in January 2026. It could search, but it treated every message the same way. I redesigned its core so that it could **decide what to do with a question**, then worked on the quality of the search, on a second source of knowledge and on the way we measure the results. All of this was teamwork, in a small team.

The best way to explain how it works is to follow our question about recycling centres.

## Following one question

### First, understand what is being asked

Not every message is a search. Some people say hello, some ask what the assistant can do, and others try a question that has nothing to do with the platform.

The assistant therefore starts by choosing a path: search, continue the conversation, explain what it can do, or politely say that the subject is out of its scope. It looks like a detail, but it is what stops it from launching a search, and inventing an answer, for a question it should not answer at all.

For a real search, the question is then broken down into a subject, a place and a period. Here, the subject is clear. The place is not: "near me" does not tell us much.

### Then, search in two ways at once

I implemented a **hybrid search**, which combines two approaches that fail in opposite ways:

-   **Searching by meaning:** the question is turned into a vector and compared with those of the datasets. This is how the assistant knows that an "aerial view" and an "orthophotograph" are the same thing. But it can miss an exact name or a code.
-   **Searching by words:** Elasticsearch looks for the terms of the question in several fields at once, and each field has its own weight. A match in the title counts more than a match in the keywords or the organisation, which counts more than a match in the description. An exact phrase in the title or a matching period gives an extra boost. It is precise on names and codes, but weaker on synonyms.

Running both is the easy part. The difficulty is to **combine them**, because their scores do not measure the same thing and cannot simply be added together. I used a weighted **Reciprocal Rank Fusion**, which ignores the scores and only looks at the positions. Each dataset earns points according to its rank in each list, and each list has its own weight. A dataset that both searches consider relevant naturally rises to the top.

This gives a short list of good candidates, but not yet an answer. A language model then reads them again, compares them with the original question and only keeps the ones that really answer it.

### And ask, instead of guessing

This is the step that changes the experience the most. Several territories publish the location of their recycling centres. The easy solution would be to list everything and let the user sort it out. Instead, the assistant pauses, explains what it has found and **asks which area the user is interested in**. Once it has the answer, it resumes where it stopped.

::AppGallery{baseUrl="/img/portfolio/datagrandest-assistant" :imagesUrl='["clarification.png"]' :imagesAlt='["The assistant asks which territory the user means, then finds the dataset for Strasbourg"]'}
::

A search can take a few seconds, so I also made the assistant show what it is doing while it works. With the answer, it displays the query it actually used. If the result is not what you expected, you can see how your question was understood.

## Speaking the language of the region

Public administration has its own vocabulary. A user may type "PLU" while the dataset talks about a "plan local d'urbanisme" (local zoning plan), or the other way around. A language model knows some of these acronyms, and is sometimes confidently wrong about the others.

It was safer not to depend on its memory, so I added a dictionary that the assistant consults before searching, and the team later extended it with the terms of the platform. The same idea applies to places and dates: the number of a department is linked to its name, and a question about two different years becomes two searches, so that one year does not hide the other.

Users are not limited to French either. The testers even asked a question in Alsatian: the assistant understood it, searched the catalogue and replied in French, like the data it relies on.

## Beyond the catalogue

Users don't only look for data. They also want to know which services the platform offers or what a project is about. This information was on the website, not in the catalogue.

I built the pipeline that brings this content to the assistant. The main challenge was not to import it once, but to **keep it right over time**. Only the pages that changed are processed again, a deleted page disappears from the answers, and if the website is temporarily unavailable, the assistant keeps what it already knows.

The user doesn't have to choose between the two sources. The assistant does it for them, and gives the links to the pages it used.

::AppGallery{baseUrl="/img/portfolio/datagrandest-assistant" :imagesUrl='["sources.png"]' :imagesAlt='["An answer based on the content of the website, and a question asked in Alsatian, answered in French"]'}
::

## How do you know it got better?

With a language model, changing one sentence in an instruction can fix one question and silently break ten others. Trying a few examples by hand and feeling that "it looks better" is not enough.

So we treated quality like any other part of the software: with tests. I extended the evaluations of the project, which replay a set of questions and compare two versions of the assistant on the same basis. The hybrid search, for example, was adopted because it found the right dataset more often, not because it sounded good on paper. I also added dedicated evaluations for the acronyms, the departments and the content of the website.

The questions asked by the DataGrandEst testers are also part of these evaluations. A mistake they report becomes a case we keep checking.

## What I take away from it

The AI is only one part of an AI assistant. Most of my work was around it: preparing clean data, giving the model a precise and limited task at each step, and checking what comes out.

And a good assistant is not the one that always has an answer. On a public platform, a wrong answer costs more than a question, or than an honest "I don't know".

## Built with

-   [Python](https://www.python.org/) and [FastAPI](https://fastapi.tiangolo.com/) for the backend.
-   [LangGraph](https://www.langchain.com/langgraph) to orchestrate the steps of the assistant.
-   [Elasticsearch](https://www.elastic.co/elasticsearch) and [PostgreSQL](https://www.postgresql.org/) for the search by meaning and by words.
-   [Phoenix](https://phoenix.arize.com/) for the evaluations.
-   [Vue.js](https://vuejs.org/) for the chat, integrated into a [geOrchestra](https://www.georchestra.org/) platform.

You can try it on the [DataGrandEst DataHub](https://www.datagrandest.fr/datahub/): it is the bubble in the bottom right corner.

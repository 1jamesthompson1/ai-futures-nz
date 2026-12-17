# AI Futures NZ

A small static website mapping possible AI futures for Aotearoa New Zealand, and the home of the
NZ-2029 project.

Live site: <https://james.sjhl.nz/ai-futures-nz/>

## Editing the tree

The homepage tree is generated at build time from `paths.canvas` — an Obsidian Canvas file at the
project root. Each card is a node, each connection is a branch, and edge labels are shown on the
branch. Cards can have multiple parents; they appear under each incoming branch. Cycles are not
supported.

Card text is Markdown. The first line becomes the card title if it is a Markdown heading (`# Title`)
or a single bold line (`**Title**`); everything after it is shown as notes on the card. Footnotes work
as normal Markdown and are scoped to the card they appear in:

````md
**Title here**

More detail with a footnote.[^1]

[^1]: The source or explanation.
````

Cards without connections appear under “Unconnected notes” on the homepage. Labels above cards
(`Starting point`, `Branching event`, `Path`, `Outcome`, `Note`) are derived from the connections
unless overridden.

For longer notes, a Canvas **file node** can point at a Markdown file instead of using card text. The
path is relative to the project root. Front matter can set `title` and `label`:

````md
---
title: Card title
label: Branching event
---

Markdown notes with footnotes.[^1]

[^1]: The source or explanation.
````


## Development

Requires Node 22 or newer.

```sh
npm install
npm run dev      # local dev server
npm run check    # Astro + TypeScript checks
npm run build    # static build into dist/
```

Built with [Astro](https://astro.build/). Pushing to `main` deploys to GitHub Pages.

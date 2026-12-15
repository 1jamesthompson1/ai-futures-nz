# AI Futures NZ

A small static website mapping possible AI futures for Aotearoa New Zealand, and the home of the
NZ-2029 project (a New Zealand counterpart to AI-2027, AI-2040 and Europe-2031).

Live site: <https://james.sjhl.nz/ai-futures-nz/>
(the `1jamesthompson1.github.io/ai-futures-nz/` URL redirects here because the user Pages site has a custom domain).

## What's on the site

- **The tree** (`/`) — starts with three global situations: Progress halts, Progress slows down and
  Progress has rapid take-off. What New Zealand can do in each is still undecided, so no branches
  are shown yet.
- **About** (`/about/`) — the motivation behind the project, with notes and sources.
- **Risks** (`/risks/`) — placeholder for a working list of risks.
- **Actions** (`/actions/`) — placeholder for the actions New Zealand could take.

Every page carries a yellow-and-black construction banner at the top while the site is being built.

## Editing the tree

The three starting situations live in [`src/data/tree.ts`](src/data/tree.ts). Each has a title and a
one-line summary. Branches have deliberately not been added yet, because none have been decided.

The tree is a plain layout:

- three columns on desktop, one under another on narrow screens;
- no JavaScript and no diagram library;
- all styling is in `src/styles/global.css`.

## Development

Requires Node `>=22.23.4`.

```sh
npm install
npm run dev       # local dev server
npm run check     # Astro + TypeScript checks
npm run build     # static build into dist/
npm run preview   # preview the production build
```

The site is built with [Astro](https://astro.build/). There is no client-side framework and no
JavaScript shipped to the browser.

## Project structure

```text
public/favicon.svg             Logo mark used as the favicon
src/
  components/                  Header, footer, construction banner, logo mark
  data/tree.ts                 The three global situations
  layouts/BaseLayout.astro     HTML shell, metadata, fonts
  lib/url.ts                   Base-path-aware URL helpers
  pages/
    index.astro                The tree
    about.astro                Motivation
    risks.astro                Placeholder
    actions.astro              Placeholder
  styles/global.css            All styles, including the tree layout
astro.config.mjs               site + base for GitHub Pages
.github/workflows/deploy.yml   Build and deploy to GitHub Pages on push to main
```

## Deployment

Pushing to `main` (or running the **Deploy to GitHub Pages** workflow manually) builds the site and
deploys `dist/` to GitHub Pages.

The site is served from the project subpath `/ai-futures-nz/`, so `site` and `base` are set in
`astro.config.mjs` and internal links go through the `url()` helper in `src/lib/url.ts`. `site`
points at the custom domain `https://james.sjhl.nz`, which is configured on the user Pages site. If
the domain or repo name changes, update those two values and `README.md`.

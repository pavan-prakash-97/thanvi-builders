# THANVI BUILDERS & DEVELOPERS

A responsive, single-page website for THANVI Builders & Developers: a dark editorial layout with a night-view hero, About film, services, projects, a before/after slider, Why Choose Us, a five-step process and contact details.

## Stack

- React 19 + Vite 7
- Framer Motion (About film parallax)
- Lucide icons
- Locally hosted Montserrat (headings) and Inter (body) variable fonts
- Locally optimized responsive WebP photography and MP4 film

## Run locally

```bash
pnpm install
pnpm dev
```

Production build and preview:

```bash
pnpm build
pnpm start
```

`pnpm start` uses the small range-capable server in `scripts/serve-dist.mjs`, which supports the HTTP range requests video playback needs.

The project uses a hoisted `node_modules` layout (see `pnpm-workspace.yaml`); this has no effect on the deployed output.

## Structure

- `src/App.jsx` renders the page, `src/components/RedesignPage.jsx`.
- `src/components/AboutFilmLockup.jsx` is the About film with its inset card and rotating stamp.
- `src/components/BeforeAfter.jsx` is the draggable before/after slider (pointer, touch and arrow keys).
- `src/components/Primitives.jsx` holds `Picture`, the responsive image helper (`/images/<name>-{480,900,1600}.webp`).
- `src/data/redesign.js` holds all page content: contact details, services, projects, Why Choose Us, process steps.
- `src/styles/global.css` holds the reset, element defaults and base styles for the film lockup and slider; `src/styles/redesign.css` holds the page design (all classes are prefixed `rd-`).

## Media

- `public/images/in-*.webp` — India photography, mostly South India. Sources, locations and Unsplash links are listed in `scripts/download-india-images.mjs`. All are free under the Unsplash License.
- `public/images/rd-film-end-*.webp` — the closing frame of the About film, used as its inset card.
- `public/images/material-house-{before,after}-enhanced-*.webp` — before/after slider stills (supplied placeholders).
- `public/videos/about-process.mp4` and `about-process-poster.webp` — the client-supplied construction film (1344×768, muted, plays only while visible, respects reduced motion).
- `public/logo/` — logo artwork and the favicon. Only the favicon is used by the page today; `scripts/process-logo.py` rebuilds the logo variants from `assets-source/logo/`.

## Content to confirm before launch

- **Email** — not shown; add it to `rdContact` in `src/data/redesign.js` once a confirmed address is supplied.
- **Projects** — the project index shows labelled concept placeholders; replace them with verified projects and photography.
- **Images** — replace stock photography and the slider stills with approved THANVI project material when available.
- Check the page title, meta description and favicon in `index.html`.

## QA

`scripts/qa-redesign-blocks.mjs` checks the About, Services, Projects and Contact sections and the navigation anchors against a running preview on port 4173. Screenshots go to `/qa`.

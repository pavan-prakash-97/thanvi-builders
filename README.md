# THANVI BUILDERS & DEVELOPERS

A premium, responsive architectural website built around a cement-and-concrete visual system, a scroll-scrubbed construction film hero, a cinematic Three.js CTA, and a complete construction / development company narrative.

## Stack

- React 19 + Vite 7
- Three.js, React Three Fiber, Drei
- Framer Motion
- Lenis smooth scrolling
- Lucide icons
- Locally hosted Instrument Sans + Instrument Serif typography for the original design; Manrope remains available for the alternate New Vision design
- Locally optimized WebP photography
- Locally optimized scroll-scrubbed MP4 hero film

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

`pnpm start` uses the lightweight range-capable server in `scripts/serve-dist.mjs`, which supports HTTP range requests required for smooth video seeking. The Vite `preview` command can also be used in an unrestricted environment.

The site is configured to use a hoisted `node_modules` layout because the build environment used for QA does not allow package-manager symlinks. This is configured in `pnpm-workspace.yaml` and has no effect on the deployed output.

## New Vision alternate design

The alternate design is available at `/?view=redesign`. It is a separate, namespaced dark editorial page with its own styles in `src/styles/redesign.css` and shares the services, values, projects, and contact data from `src/data/site.js`. It includes dedicated About Us, Services, Projects, and Contact sections around the cinematic hero. The original design remains available at `/`, and the Original / New switch in the navigation moves between them.

## Hero film

The hero uses a muted 24-second construction time-lapse. On desktop it is pinned for a two-screen scroll track and scrubbed by scroll position. On mobile and touch-first devices it plays automatically as a muted looping video; the hero collapses to one screen and the progress/timecode follow playback. The film progress bar and timecode are reflected in the hero UI.

Files:

- `public/videos/hero-construction-v2.mp4` — optimized 1280×720, 24 fps, 6.5 MB
- `public/videos/hero-construction-v2-poster.webp` — mid-construction fallback frame

To replace the film, encode a new H.264 MP4 with `+faststart`, keep audio removed, and update the two paths in `src/components/Hero.jsx`. Keep the clip near 24 seconds or adjust the hero track height in `.hero-track`. A server that supports range requests (as `scripts/serve-dist.mjs` does) is important for smooth seeking.

## About film

The About section uses a second client-supplied time-lapse showing the site progress from an empty plot to the completed THANVI home. It plays muted on a loop only while visible, pauses off-screen, and respects reduced-motion preferences.

Files:

- `public/videos/about-process.mp4` — optimized 1344×768, 24 fps, 3.7 MB
- `public/videos/about-process-poster.webp` — completed-home poster frame
- `public/images/about-vframe-detail-*.webp` — V-frame material-study inset matched to the completed home in the film

## Material Integrity slider

The Why Choose Us section includes a draggable before/after comparison using the supplied construction and completed-house stills. It supports pointer dragging, touch, and keyboard arrow keys. Drag operations are confined to the comparison with `touch-action: pan-y`, so vertical page scrolling continues to work on mobile.

Files:

- `public/images/material-house-before-enhanced-*.webp` — construction-stage still
- `public/images/material-house-after-enhanced-*.webp` — completed twilight still

Replace both placeholder stills with licensed THANVI project photography before launch.

## Brand logo

The supplied logo artwork is used in two transparent, colour-corrected variants:

- `public/logo/thanvi-logo-light.webp` — white lettering and architectural mark for dark backgrounds, the hero, intro, and footer.
- `public/logo/thanvi-logo-dark.webp` — dark lettering for the light navigation after the hero.
- `public/logo/favicon.png` — square architectural mark for the browser icon.

`BrandLockup` in `src/components/Brand.jsx` cross-fades between the two variants based on the navbar state. The supplied source PNG and the background-removal/dark-variant script are kept in `assets-source/logo/` and `scripts/process-logo.py`.

## Content to replace before launch

All company-specific details are intentionally placeholders:

- **Contact details** — update `contact.phone`, `contact.email`, `contact.address`, `contact.whatsapp`, `contact.mapsQuery`, and social URLs in `src/data/site.js`.
- **Project portfolio** — replace the eight concept studies in `src/data/site.js` with verified projects, locations, imagery, and credentials.
- **Statistics** — replace the four illustrative dummy metrics in `src/data/site.js` with verified figures. The UI labels them as editable placeholders.
- **Images** — replace `/public/images/*` with approved company photography when available.
- **Google Maps** — replace the visual map placeholder in `src/components/Contact.jsx` with an embed after confirming the office address.
- **Copyright line** — retained from the supplied brief. Update if needed.

Check the page title, meta description, and favicon as part of launch.

## Contact form delivery

The form includes client-side validation, keyboard/focus states, error messaging, a spam honeypot, consent confirmation, and local success feedback.

In preview mode, submissions are saved in the browser under the `thanvi-inquiries` localStorage key. To deliver inquiries to your team, set an endpoint in `.env`:

```env
VITE_CONTACT_ENDPOINT=https://your-api.example.com/contact
```

The endpoint receives a JSON `POST` with:

```json
{
  "reference": "TB-261210-123",
  "name": "Full name",
  "email": "Email",
  "phone": "Phone",
  "service": "Selected service",
  "details": "Project details",
  "source": "THANVI website",
  "submittedAt": "ISO timestamp"
}
```

Any endpoint that accepts JSON and returns a 2xx response will work (Formspree, Basin, a serverless function, etc.). Keep API credentials server-side.

## Image and film credits

Photography is sourced from [Unsplash](https://unsplash.com) and [Pexels](https://www.pexels.com) and optimized locally. The process timeline uses stage-specific images:

- Consultation — Pexels photo `8961026` by Mikael Blomkvist.
- Planning & Design — Unsplash photo `photo-1503387762-592deb58ef4e`.
- Cost Estimation — Unsplash photo `photo-1454165804606-c3d57bc86b40`.
- Construction — Unsplash photo `photo-1504307651254-35680f356dfd`.
- Quality Inspection — Pexels photo `7937762` by Pavel Danilyuk.
- Project Handover — Pexels photo `7579199` by Kindel Media.

The hero construction time-lapse and About transformation film were supplied by the client. The Material Integrity before/after stills were supplied as placeholders. Replace all stock imagery and client-supplied film with original verified THANVI project material before a real launch.

## QA

`scripts/qa-video.mjs` verifies desktop scroll-driven video seeking and reverse scrubbing. `scripts/qa-mobile-loop.mjs` verifies mobile autoplay, looping, off-screen pausing, and resume-on-return. `scripts/qa-about-video.mjs` verifies the About film autoplay, off-screen pausing, and the four/two/one-column value layout. `scripts/qa-projects-grid.mjs` verifies the project mosaic at desktop, tablet, and mobile widths. `scripts/qa-material-slider.mjs` verifies the Material Integrity slider’s pointer, keyboard, and mobile behavior. `scripts/qa-redesign-blocks.mjs` verifies the New Vision About, Services, Projects, and Contact sections and navigation anchors. `scripts/qa2.mjs` contains the broader Playwright interaction checks for navigation, filters, the project modal, the mobile menu, and the contact form. Screenshots are captured into `/qa`.

## Accessibility notes

- Semantic landmarks and a skip link are included.
- Project filtering uses pressed states and labelled controls.
- The project modal traps no focus, but supports Escape and overlay dismissal; add a full focus trap if your compliance requirements demand it.
- The contact form uses associated labels, `aria-invalid`, and inline error descriptions.
- The hero film is muted, plays inline, and loops automatically on touch-first devices. Desktop uses scroll-scrubbing. Reduced-motion preferences disable the intro, pinning, autoplay, and film scrubbing, leaving the poster frame.
- The About film is muted, plays only while visible, and does not autoplay for reduced-motion users.
- Decorative media and 3D canvases are hidden from assistive technology.

# thanvi-builders

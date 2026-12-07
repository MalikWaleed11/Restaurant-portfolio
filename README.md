# Cinder & Sorrel — Restaurant Website

A responsive, accessible one-page website for **Cinder & Sorrel**, a fictional
wood-fired restaurant. I built it as a portfolio project to show modern
front-end work: React Server Components, a server-validated booking form,
interactive UI built from scratch, and careful attention to performance and
accessibility.

**Live site: [malik-waleed-portfolio.vercel.app](https://malik-waleed-portfolio.vercel.app)**

![Cinder & Sorrel hero section](docs/hero.jpg)

| Interactive menu | Mobile |
| --- | --- |
| ![Menu with category tabs and dietary filters](docs/menu.jpg) | ![Mobile layout](docs/mobile.jpg) |

## Features

- **Interactive menu**: category tabs that follow the WAI-ARIA tabs pattern
  (arrow keys, Home and End), dietary filters (vegetarian, vegan,
  gluten-free) with live counts, and an empty state.
- **Table booking**: a form wired to a **Next.js Server Action**. The server
  checks every field, including closed days, real seatings only, a 60-day
  booking window and an hour's notice for same-day bookings. Errors appear
  next to each field and the user's input is kept. A honeypot field catches
  spam bots.
- **Seatings that follow the opening hours**: pick a date and the time
  dropdown fills with that day's seatings. Sunday has separate brunch and
  dinner services, and closed days are flagged.
- **"Open now" badge** worked out in the restaurant's own time zone
  (`America/Los_Angeles`), so it's right wherever the visitor is.
- **Gallery lightbox** built on the native `<dialog>` element, which gives
  focus trapping, closing with Escape and focus return. Arrow keys move
  between images.
- **Reviews carousel** that pauses on hover and focus and doesn't autoplay
  for users who prefer reduced motion.
- **Scroll-spy navigation**: an `IntersectionObserver` highlights the
  section you're reading. On mobile the menu opens full screen.
- **Scroll-reveal animations** use CSS scroll-driven animations
  (`animation-timeline: view()`) and no JavaScript. They're turned off for
  reduced-motion users and in browsers that don't support them.
- **A street map drawn in SVG**, so there's no third-party map embed or API
  key.

## Engineering highlights

| Area | What I did |
| --- | --- |
| **Performance** | The page is prerendered as static HTML. Only interactive pieces are Client Components. Images go through `next/image` with blur placeholders and responsive `sizes`. Fonts are self-hosted with `next/font`. |
| **Accessibility** | Semantic landmarks, a skip link, labelled form controls with `aria-invalid` and `aria-describedby`, keyboard support for every widget, visible focus styles and `prefers-reduced-motion` support. |
| **SEO** | Metadata API, an Open Graph image, `sitemap.xml`, `robots.txt` and `Restaurant` JSON-LD structured data with opening hours. |
| **Testing** | Unit tests in Vitest for the opening-hours logic, booking validation and menu filtering. |
| **Maintainability** | Content is kept apart from the UI. Restaurant details live in `src/data/site.ts` and menu items in `src/data/menu.ts`. Business rules are pure functions in `src/lib`, shared by the server action and the tests. |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components)
- React 19 (`useActionState`, `useSyncExternalStore`)
- TypeScript
- Tailwind CSS v4
- Vitest

No UI libraries: every component and icon is written by hand.

## Getting started

Requires Node.js 22 or later.

```bash
npm install
npm run dev        # http://localhost:3000
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Serve the production build |
| `npm test` | Run the unit tests |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Type-check with TypeScript |

## Project structure

```
src/
├── app/
│   ├── actions.ts        # Server Action for the booking form
│   ├── layout.tsx        # Fonts, metadata, JSON-LD
│   ├── page.tsx          # Puts the page sections together
│   ├── globals.css       # Tailwind theme, design tokens, animations
│   └── not-found.tsx, robots.ts, sitemap.ts, icon.svg, opengraph-image.jpg
├── components/           # One file per section, plus shared UI and icons
├── data/                 # Restaurant details, menu, reviews, gallery
├── lib/                  # Pure logic (hours, booking validation, filters) and tests
└── assets/images/        # Photos, imported statically for blur placeholders
```

## Making it your own

All of the restaurant's details (name, address, phone, opening hours and
time zone) are in [`src/data/site.ts`](src/data/site.ts). Menu items and
dietary tags are in [`src/data/menu.ts`](src/data/menu.ts). The colour
palette is set by the `@theme` tokens at the top of
[`src/app/globals.css`](src/app/globals.css).

The booking form is a demo and doesn't store anything. To take real bookings,
save the validated booking in `requestReservation` (`src/app/actions.ts`) and
send a confirmation email from there.

## Credits

- Photography from [Unsplash](https://unsplash.com), used under the
  [Unsplash License](https://unsplash.com/license).
- Cinder & Sorrel, its staff and its reviews are fictional.

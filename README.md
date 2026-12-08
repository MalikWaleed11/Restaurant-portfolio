# Malik Waleed — Portfolio

My portfolio site: a homepage about me and what I build, with each project
as a full, working website you can click through. I design and build fast,
animated websites for businesses.

**Live site: [malik-waleed-portfolio.vercel.app](https://malik-waleed-portfolio.vercel.app)**

![Portfolio homepage](docs/portfolio.jpg)

| Page | What it is |
| --- | --- |
| [`/`](https://malik-waleed-portfolio.vercel.app) | The homepage: about me, my work, what I offer and how to hire me |
| [`/work/cinder-sorrel`](https://malik-waleed-portfolio.vercel.app/work/cinder-sorrel) | Project 1: a complete restaurant website |

## The homepage

- **Project cards** pair a desktop screenshot with a phone screen recording.
  The video plays muted while it's on screen and only downloads once it's
  near. Visitors who prefer reduced motion get the poster and play controls
  instead.
- **A contact form that emails me.** Every "Hire me" button jumps straight to
  it. Messages arrive in my inbox through [Resend](https://resend.com), with
  Reply-To set to the visitor, so I can answer in one tap. It works in in-app
  browsers like TikTok's, where `mailto:` links often go nowhere. Fields are
  checked on the server, a hidden field catches bots, and if sending ever
  fails the visitor is shown my email address instead.
- **The same motion system** as the projects: the headline rises line by line,
  sections fade up as you scroll, and the skills strip reacts to your
  scrolling.
- **Each project page has its own** title, icon and share image, plus a
  "Made by Malik Waleed" badge that leads back to the homepage.

## Project 1: Cinder & Sorrel

A responsive, accessible one-page website for **Cinder & Sorrel**, a fictional
wood-fired restaurant: React Server Components, server-validated forms, GSAP
scroll animation, interactive UI built from scratch, and careful attention to
performance and accessibility.

**[View it live](https://malik-waleed-portfolio.vercel.app/work/cinder-sorrel)**

![Cinder & Sorrel hero section](docs/hero.jpg)

| Interactive menu | Mobile |
| --- | --- |
| ![Menu with category tabs and dietary filters](docs/menu.jpg) | ![Mobile layout](docs/mobile.jpg) |

### Features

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
- **GSAP animation** throughout:
  - an intro where the headline rises line by line (SplitText);
  - section headings that rise into view, and content that fades up in
    staggered batches (ScrollTrigger);
  - photo parallax and wipe reveals;
  - numbers that count up;
  - a word strip that speeds up, or reverses, with your scrolling;
  - private dining cards that stack as you scroll;
  - the map's streets drawing themselves (DrawSVG);
  - the menu's tab highlight sliding between tabs (Flip);
  - a scroll progress bar.
- **Motion that respects the visitor**: every animation sits inside
  `gsap.matchMedia()`, so people who prefer reduced motion, or who have
  JavaScript turned off, get the finished page straight away. A tiny
  pre-paint script hides the hero text only when the intro is going to run,
  so it never flashes.
- **Private dining & events**: three spaces with capacity, inclusions and
  pricing, and an enquiry link.
- **Newsletter sign-up** in the footer, handled by a second Server Action
  with its own validation and honeypot.
- **A street map drawn in SVG**, so there's no third-party map embed or API
  key.

## Engineering highlights

| Area | What I did |
| --- | --- |
| **Performance** | The page is prerendered as static HTML. Only interactive pieces are Client Components. Sections stay Server Components and opt in to animation with `data-` attributes, which one small client component (`page-motion.tsx`) picks up. Images go through `next/image` with blur placeholders and responsive `sizes`. Fonts are self-hosted with `next/font`. |
| **Accessibility** | Semantic landmarks, a skip link, labelled form controls with `aria-invalid` and `aria-describedby`, keyboard support for every widget, visible focus styles and `prefers-reduced-motion` support. |
| **SEO** | Metadata API, an Open Graph image, `sitemap.xml`, `robots.txt` and `Restaurant` JSON-LD structured data with opening hours. |
| **Testing** | Unit tests in Vitest for the opening-hours logic, booking, newsletter and contact validation, menu filtering, and the contact form's server action (with Resend mocked). |
| **Maintainability** | Content is kept apart from the UI. Restaurant details live in `src/data/site.ts` and menu items in `src/data/menu.ts`. Business rules are pure functions in `src/lib`, shared by the server action and the tests. |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components)
- React 19 (`useActionState`, `useSyncExternalStore`)
- TypeScript
- Tailwind CSS v4
- [GSAP](https://gsap.com) with ScrollTrigger, SplitText, Flip and DrawSVG
- [Resend](https://resend.com) for the contact form's email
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

### Contact form email

The contact form sends email through Resend. On Vercel, install the
[Resend integration](https://vercel.com/marketplace/resend) and connect it to
the project: it adds the `RESEND_API_KEY` environment variable. To run the
form locally, pull it with `vercel env pull` or put your own key in
`.env.local`. Without a key the form still works, but shows visitors a
"couldn't be sent, email me instead" message.

To check the setup, open `/api/contact-status` on the deployment. It says
whether the form can send and, if not, why (the variable is missing from
that environment, misnamed, or empty). It never shows the key.

| Variable | What it does |
| --- | --- |
| `RESEND_API_KEY` | Lets the site send email through Resend. Required for the form to send. |
| `CONTACT_FROM_EMAIL` | Optional. The address the emails come from. Until you verify a domain in Resend, leave it unset: mail comes from `onboarding@resend.dev`, which Resend only delivers to the email on your Resend account. |

## Project structure

```
src/
├── app/
│   ├── page.tsx           # The portfolio homepage
│   ├── layout.tsx         # Fonts, shared metadata, the pre-paint motion script
│   ├── work/
│   │   └── cinder-sorrel/ # Project 1: its page, metadata, icon and share image
│   ├── actions.ts         # Server Actions: the contact form, booking and the newsletter
│   ├── globals.css        # Tailwind theme, design tokens, animations
│   └── not-found.tsx, robots.ts, sitemap.ts, icon.svg, opengraph-image.jpg
├── components/
│   ├── portfolio/         # Homepage sections, the contact form and the phone video player
│   ├── page-motion.tsx    # GSAP scroll animation, shared by every page
│   └── …                  # One file per restaurant section, shared UI and icons
├── data/
│   ├── portfolio.ts       # My details, services and the list of projects
│   └── site.ts, menu.ts, content.ts  # The restaurant's details and content
├── lib/                   # Pure logic (hours, validation, filters), tests and the GSAP setup
└── assets/                # Photos and screenshots, imported statically for blur placeholders
public/work/               # Each project's phone screen recording and its poster
```

## Adding a project

1. Build the site in `src/app/work/<name>/page.tsx`. Its metadata goes in the
   page, and its own `icon.svg` and `opengraph-image.jpg` sit beside it.
2. Add a desktop screenshot to `src/assets/portfolio/`, and a phone screen
   recording with a poster frame to `public/work/<name>/`.
3. Add an entry to `projects` in
   [`src/data/portfolio.ts`](src/data/portfolio.ts). The homepage and the
   sitemap pick it up from there.

## Making it your own

My name, email, services and the "How it works" steps are in
[`src/data/portfolio.ts`](src/data/portfolio.ts). Contact form messages go to
the email set there.

For the restaurant, its details (name, address, phone, opening hours and time
zone) are in [`src/data/site.ts`](src/data/site.ts). Menu items and dietary
tags are in [`src/data/menu.ts`](src/data/menu.ts). The colour palette is set
by the `@theme` tokens at the top of
[`src/app/globals.css`](src/app/globals.css).

The booking form is a demo and doesn't store anything. To take real bookings,
save the validated booking in `requestReservation` (`src/app/actions.ts`) and
send a confirmation email from there.

## Credits

- Photography from [Unsplash](https://unsplash.com), used under the
  [Unsplash License](https://unsplash.com/license).
- Animation by [GSAP](https://gsap.com), used under its free
  [Standard License](https://gsap.com/standard-license). The production build
  strips comments, so GSAP's copyright notice (and the other libraries') is
  kept in [`public/third-party-notices.txt`](public/third-party-notices.txt).
- Cinder & Sorrel, its staff and its reviews are fictional.

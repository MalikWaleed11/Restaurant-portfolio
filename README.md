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
| [`/work/volt`](https://malik-waleed-portfolio.vercel.app/work/volt) | Project 2: a gym website with a bookable class timetable |
| [`/work/marlow-reed`](https://malik-waleed-portfolio.vercel.app/work/marlow-reed) | Project 3: a real estate website with home search, a map and a mortgage calculator |
| [`/case-studies/…`](https://malik-waleed-portfolio.vercel.app/case-studies/cinder-sorrel) | A case study for each project: the brief, what I built and why, the design and how it's built |

## The homepage

- **Light or dark, in my own colours.** The light look is the dark one
  turned over: its cream type becomes the paper, its near-black background
  becomes the type, and the ember accent goes a shade deeper so it still
  reads at 4.5:1. Headlines are Syne, the same as the dark original, and the
  logo is the site's icon, an "M" in one stroke with an ember dot. A switch
  in the header turns the whole site dark. The choice is remembered, on the
  case studies and the privacy page too, and it's set before the page
  paints, so there's no flash of the wrong one. It's one class,
  `.theme-studio` in `globals.css`, over the shared tokens.
- **An opening, once a visit.** The first time someone opens the homepage
  in a tab, my name builds itself letter by letter on a dark screen while a
  counter runs to 100, then the screen splits in two and opens onto the
  page, whose top section settles into place as it parts. It's plain CSS
  and takes 2.4 seconds. Reloads, links straight to a section and visitors
  who prefer reduced motion skip it, and the page underneath is drawn from
  the first moment, only covered (`opening.tsx`).
- **The hero** says what I do, with three true numbers under it. Beside it,
  a browser window has a tab for each of my sites, with its address in the
  bar and the phone version in front. The tabs take turns on their own, and
  stay put once you pick one (they're real tabs: arrow keys, Home and End
  work). They also wait while the pointer or focus is on the window, while
  it's off screen, and for visitors who prefer reduced motion. A glossy
  copper knot floats behind the window, peeking out over its corner: it
  turns on its own, faster as you scroll, and leans toward the mouse, or
  toward your finger on a phone. Its 48 frames are rendered ahead of time
  with three.js (`scripts/hero-knot`), so a phone only shows pictures; they
  download once the page has loaded, and until then (or with reduced motion
  or data saver) it's a still (`hero-knot.tsx`). Two strips of skills and
  tools slide in opposite directions under it, faster as you scroll.
- **About, Services, Process.** A short intro with a "short version" card;
  a dark band for the one-person pitch, with design, code and Google drawn
  as three overlapping circles and me in the middle; six services, each
  with its own icon; four steps from idea to launch, joined by a road. As
  the steps scroll up, a ribbon runs along the road with a glowing dot
  riding its tip, and each step lights up as the dot reaches it (across the
  top of the cards on big screens, down their side on phones;
  `process-road.tsx`).
- **A liquid film between the sections.** As you scroll, a pool of black
  liquid with my "M" in it rises into a big drop with smaller drops
  circling it like moons. They pour back into the pool, the liquid bursts
  into spikes, then pulls together and builds a laptop whose screen switches
  on to show this site. Each project site has its own version. The scroll
  drives it, so it plays backwards too. It's 97 pictures, rendered ahead of
  time from a WebGL shader (see [The liquid film](#the-liquid-film)), so a
  phone only has to show pictures, not draw liquid: it stays smooth on
  any phone or tablet. Phones get smaller pictures, they download only once
  the page has loaded and the film is near, and visitors who prefer reduced
  motion get a still.
- **Project cards** pair a desktop screenshot with a phone screen recording.
  As a card scrolls up, its screens fly in: the browser window swings up
  from far back, tipped away, and lands flat while its shadow tightens
  under it, then the phone sweeps in from the side and bobs gently once it
  has landed. The scroll drives it, so it plays backwards too (`flyIn` in
  `page-motion.tsx`). The video plays muted while it's on screen and only
  downloads once it's near. Visitors who prefer reduced motion get the
  screens in place, the poster and play controls instead.
- **Template vs. custom.** A before-and-after slider puts a plain template
  homepage over the real Cinder & Sorrel homepage. The template is a mock-up
  made for the comparison (`src/assets/portfolio/template-before.jpg`), and
  the caption says so. Drag anywhere on the picture, tap it, or use the arrow
  keys; the handle sweeps across once when it first comes into view, unless
  the visitor prefers reduced motion.
- **A contact form that emails me.** Every "Start a project" button jumps
  straight to it. Messages arrive in my inbox through [Resend](https://resend.com), with
  Reply-To set to the visitor, so I can answer in one tap. It works in in-app
  browsers like TikTok's, where `mailto:` links often go nowhere. Fields are
  checked on the server, a hidden field catches bots, and if sending ever
  fails the visitor is shown my email address instead.
- **Client reviews.** Clients leave a star rating and a few words under
  "Worked with me?". Nothing appears straight away: each review emails me a
  link to a private page where I publish or delete it, so spam and fake
  reviews never reach the site. Published reviews show with their stars and
  the average rating. The reviewer's email is never shown.
- **Fewer replies that bounce.** The form suggests a fix for common typos
  ("Did you mean jamie@gmail.com?" for `gmial.com`), and the server turns
  away addresses whose domain can't receive email: one that doesn't exist,
  or has no mail servers. If the lookup can't answer, the message goes
  through anyway. No website can tell whether a mailbox at a real provider
  exists, so there's also an optional phone field, added to the email as a
  tap-to-call link.
- **A privacy policy** at `/privacy`, in plain English: what the contact
  form and reviews collect and why, which services handle it (Resend, Vercel,
  Neon), that the demo sites' forms send and store nothing, and how to ask
  for your details to be seen or deleted. It's linked from the footer and
  under both forms. Change `UPDATED` in `src/app/privacy/page.tsx` whenever
  the text changes.
- **The same motion system** as the projects: the headline's letters fly up
  one after another, sections fade up as you scroll, and a hand-drawn line
  draws itself under "remember.". The project cards stack on top of each
  other as you scroll on big screens. Project screenshots tilt toward the
  mouse (the phone floats the other way) and open the live site. The last
  call to get in touch is a dark room with a lamp hanging over it: as it
  scrolls into view the cord gives a tug, the bulb flickers on, the lamp
  swings and settles, and a cone of warm light falls over the words. The
  cord is a real button that switches the lamp off and on (`lamp.tsx`).
  The hand-drawn line comes back under "great site.", drawing itself as it
  scrolls into view, and a round button in the corner takes you back to the
  top.
- **A signature motion on each site**, like the small animations in good
  apps: the lamp and the road here, the cloche at the restaurant, the pass
  at the gym and the door at the agency. They move only transforms and
  opacity, anything that loops stops while it's off screen, and they cost
  phones about the same as the page did without them. Visitors who prefer
  reduced motion get each one finished and still: the lamp on, the road
  drawn, the dish uncovered, the pass at rest and the door shut under its
  words.
- **A modern typeface for each site** (Syne on the homepage, a condensed
  Bricolage Grotesque for the restaurant, Anton for the gym, Inter Tight for
  the agency), whose letters fly in one after another as they come into view.
- **Premium touches on every page** (the portfolio and all three projects),
  in each site's own colours:
  - a curtain between pages: following a link to another page, a band in
    the destination's accent colour sweeps up, then a curtain with its name,
    and it lifts to reveal the new page with its intro playing
    (`page-curtain.tsx`);
  - a soft ring that trails the mouse, grows over links, and turns into a
    "View" or "Visit" bubble over photos and cards that open something
    (`cursor.tsx`; the normal pointer stays);
  - buttons that fill with colour from below, like liquid, on hover, and
    lean toward the mouse with their arrow drifting a little further;
  - a big soft light in the site's accent colour that trails the mouse, and
    on phones a glow where your finger taps, with buttons that press in
    under it and spring back (`pointer-glow.tsx`);
  - cards that light up softly where the pointer is (`data-spotlight`).

  Each project also has:
  - a band of giant words, with small photos set into the line, on a solid
    block of the accent colour, whose two rows slide in opposite directions
    as you scroll past (`type-band.tsx`);
  - a row of cards that slides sideways while its section holds still on
    big screens (`data-hpin`), and keeps working with Tab: a card that's off
    to the side slides into view when something on it gets focus;
  - a scroll scene where a small photo grows to fill the screen while two
    big words slide apart (`expand-scene.tsx`; the agency opens a door
    instead);
  - menu links whose label rolls up on hover or keyboard focus while a copy
    in the accent colour rolls in (`roll-text.tsx`).

  Phones and visitors who prefer reduced motion get plain page changes and
  no ring.
- **Packages and an FAQ.** Three packages (Starter, Business, Custom) say
  what each kind of site includes and who it's for. Their "Ask about" buttons
  open the contact form with the package already named in the message. The
  FAQ answers the usual questions (cost, timing, phones, Google, bookings).
  There are no prices on the page: every quote follows a chat.
- **Each project page has its own** title, icon and share image, plus a
  "Made by Malik Waleed" badge that leads back to the homepage.

## Case studies

Every project has a case study at `/case-studies/<project>`, built from
[`src/data/case-studies.ts`](src/data/case-studies.ts):

- **The brief**: the goal, who the site is for and what it needed. Each page
  says plainly that the business is made up.
- **What I built**: the main features, each with a screenshot of the live
  site and a note on why it matters to the business.
- **Design**: the palette, and a sample of each typeface.
- **How it's built**, with the number of automated tests behind the site, a
  link to the code and a link to test the live page with Google PageSpeed.
- **Speed scores**: Lighthouse results for the live page, in rings that fill
  up as they scroll in. A project shows them only once its `scores` have been
  measured and filled in; until then the section is left out.
- A link to the next case study, then the contact form.

The feature screenshots are in `src/assets/case-studies/`. They're taken from
the live sites, so retake them when a feature changes.

## Project 1: Cinder & Sorrel

A responsive, accessible one-page website for **Cinder & Sorrel**, a fictional
wood-fired restaurant: React Server Components, server-validated forms, GSAP
scroll animation, interactive UI built from scratch, and careful attention to
performance and accessibility. It has its own look: heavy, condensed
Bricolage Grotesque headlines in capitals, over dark, with ember orange.

**[View it live](https://malik-waleed-portfolio.vercel.app/work/cinder-sorrel)**

![Cinder & Sorrel hero section](docs/hero.jpg)

| Interactive menu | Mobile |
| --- | --- |
| ![Menu with category tabs and dietary filters](docs/menu.jpg) | ![Mobile layout](docs/mobile.jpg) |

### Features

- **Born of fire**: under the hero, a pool of black liquid with the flame
  logo in it rises into a drop circled by smaller drops, bursts into spikes,
  then builds a plate under a cloche. The cloche lifts on a glowing flame.
  It's the same liquid film as the homepage, in the restaurant's colours.
- **Lift the lid**: a copper cloche sits on a plate while the scene holds
  still. As you scroll it rattles, warm light leaks from under its rim, then
  it lifts away, steam and sparks rise, and the plate turns up to face you
  with the dish and its name (`cloche.tsx`). The plate and lid are drawn in
  the same perspective, and everything that moves is a transform.
- **Interactive menu**: category tabs that follow the WAI-ARIA tabs pattern
  (arrow keys, Home and End), dietary filters (vegetarian, vegan,
  gluten-free) with live counts, and an empty state.
- **Pickup ordering**: a + on every starter, main and dessert starts an
  order. A bar keeps the running total, the bag is kept in the browser
  (`localStorage`) so it survives a reload, and the order panel offers only
  pickup times when the kitchen is open and has time to cook (25 minutes'
  notice, last pickup 30 minutes before closing). A Server Action checks the
  order again, item by item, with the same rules the tests check. It's a
  demo: nothing is charged or sent.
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
  - an intro where the headline's letters fly up one after another;
  - section headings whose letters fly into view (SplitText), and content
    that fades up in staggered batches (ScrollTrigger);
  - signature plates that slide sideways while the section holds still, and
    a "Come hungry." scene where a photo grows to fill the screen;
  - photo parallax and wipe reveals;
  - numbers that count up;
  - a word strip that speeds up, or reverses, with your scrolling;
  - sparks drifting up from the hearth over the hero photo, drawn on a
    canvas that starts once the page has loaded, rests while it's off screen
    and stays still for reduced motion (`embers.tsx`);
  - the chef's timeline, whose line fills as you scroll and lights each
    year's dot as it passes;
  - private dining cards that stack as you scroll;
  - the map's streets drawing themselves (DrawSVG);
  - the menu's tab highlight sliding between tabs (Flip);
  - a scroll progress bar.
- **Motion shared by every page** (the homepage and all three projects):
  - smooth mouse and trackpad scrolling with
    [Lenis](https://lenis.darkroom.engineering), kept in step with
    ScrollTrigger (phones and tablets keep their own native scrolling, which
    stays smooth however busy the page is); in-page links glide to their
    section everywhere and move focus there;
  - buttons that lean toward the mouse (magnetic);
  - a hero photo that drifts with the mouse;
  - photos that lean slightly with mouse-wheel scroll speed and settle when
    you stop (only the ones on screen, and not on phones);
  - intro paragraphs that light up word by word as you scroll past.
- **Motion that respects the visitor**: every animation sits inside
  `gsap.matchMedia()`, so people who prefer reduced motion, or who have
  JavaScript turned off, get the finished page straight away, with normal
  scrolling. Mouse effects only run on devices with a fine pointer.
- **An intro that doesn't wait for JavaScript**: the hero title's letters fly
  up and its pieces fade in with CSS animations (`RisingTitle` and
  `data-intro`),
  so they play from the first paint. The intro paragraph is on screen from
  the start, so the page's main content shows straight away on a slow phone.
  GSAP then sets up the scroll animations a few milliseconds at a time, so
  the page stays responsive to taps while it does.
- **Chef's tasting menu**: six courses with a photo that stays pinned beside
  the list on big screens and changes as each course scrolls past. A wine
  pairing switch adds a glass to every course, a guest counter updates the
  table total, and "Book the tasting menu" fills in the booking form's guest
  count and notes.
- **Private dining & events**: three spaces with capacity, inclusions and
  pricing, and an enquiry link.
- **Newsletter sign-up** in the footer, handled by a second Server Action
  with its own validation and honeypot.
- **A street map drawn in SVG**, so there's no third-party map embed or API
  key.

## Project 2: VOLT Strength Club

A bold, high-contrast website for **VOLT**, a fictional strength and
conditioning gym in Austin. It has its own look (Anton and Archivo type, a
black and electric-lime palette) but runs on the same motion system and
building blocks as the restaurant.

**[View it live](https://malik-waleed-portfolio.vercel.app/work/volt)**

![VOLT hero section](docs/volt.jpg)

| Class timetable | Mobile |
| --- | --- |
| ![Timetable with day tabs, class filters and Book buttons](docs/volt-timetable.jpg) | ![Mobile layout](docs/volt-mobile.jpg) |

### Features

- **Forged, not born**: the liquid film in VOLT's colours. The bolt logo
  rises out of a black pool, becomes circling drops and then spikes, and the liquid
  forges itself into a kettlebell with a glowing bolt.
- **Class timetable**: 31 classes across the week, with day tabs (WAI-ARIA
  tabs, arrow keys, and a pill that slides between days with Flip), filters by
  class type with live counts, and a Book button on every class. Spots left
  update as you book, full classes can't be booked, and a live region
  announces each change. It opens on today, worked out in the gym's time zone
  (`America/Chicago`).
- **"Find your plan" quiz**: four questions (goal, how often, how you like
  to train, experience) lead to a plan, the reasons for it, the classes to
  start with and the cost per session. "Claim your free week" carries the
  goal into the free-week form. The recommendation is a pure function, so
  the tests cover every path.
- **The VOLT app, on a phone**: a phone drawn in HTML and CSS shows the
  member app's Book, Track and Coach screens, built from the real timetable.
  Tabs switch the screen (arrow keys work too), and while the section is on
  screen they take a slow tour on their own. The tour pauses on hover or
  focus, stops once a visitor picks a tab, has a pause button, and doesn't
  run at all for visitors who prefer reduced motion.
- **Pricing with a monthly / yearly switch**: yearly gives two months free,
  and the prices count to their new values when you switch.
- **A free-week pass in 3D**: beside the sign-up, the free week is a member
  pass that flies in out of the page as you scroll, then floats over slowly
  turning charge rings while a band of light sweeps across it. With a mouse
  it tilts toward the pointer (`gym/pass-card.tsx`).
- **Free-week sign-up**: a Server Action checks every field (name, email,
  optional phone, goal and start date), errors appear next to each field,
  focus moves to the first problem, and a honeypot catches bots. Success shows
  a pass with a code to show at the front desk.
- **"Open now" badge and opening hours** for the gym, using the same
  component as the restaurant with the gym's own schedule.
- **Coaches, results and a map**: coach cards that turn from black and white
  to colour on hover, an outlined "RESULTS" word that drifts as you scroll,
  and an SVG street map that draws itself.
- **Poster-style motion**: section labels shuffle through random letters
  before settling (GSAP's ScrambleText; screen readers get the real words),
  and class cards glow lime with a band of light sweeping across on hover.
  The classes slide sideways while their section holds still, and a
  "No excuses." scene grows a photo of the racks to fill the screen.
- **Its own theme in one class**: `.theme-volt` in `globals.css` remaps the
  shared colour and font tokens, so the components keep using the same
  utility classes.

## Project 3: Marlow & Reed

A calm, light website for **Marlow & Reed**, a fictional real estate agency in
San Diego. It has its own look (Inter Tight and Manrope type on warm
paper, with a deep green accent) and is the first project with a light theme.
The pieces of the page work together: a search in the hero filters the homes,
any home can send its price to the mortgage calculator, and "Book a viewing"
fills in the viewing form.

**[View it live](https://malik-waleed-portfolio.vercel.app/work/marlow-reed)**

![Marlow & Reed hero section with a home search bar](docs/marlow-reed.jpg)

| A home's photos and details | Mobile |
| --- | --- |
| ![Home dialog with a photo gallery, facts, a monthly payment estimate and the listing agent](docs/marlow-reed-home.jpg) | ![Mobile layout](docs/marlow-reed-mobile.jpg) |

### Features

- **From the ground up**: the liquid film on the agency's light page. The
  house logo rises from the pool, becomes circling drops and spikes, then the liquid
  builds a house piece by piece, and its windows light up at the end.
- **Home search**: 12 homes across four neighborhoods, filtered by
  neighborhood, home type, bedrooms and price, and sorted by newest, price or
  size. A live count says how many match, and there's an empty state with a
  way out. The search bar in the hero sets the same filters and takes you to
  the results.
- **A map of the homes**: switch the results to a hand-drawn SVG map of San
  Diego. Pins show each home's price, preview it on hover or focus and open
  it with a tap, and a neighborhood's name filters to its homes. It's drawn
  in SVG, so there's no map service or API key, and pins mark the
  neighborhood rather than the exact address.
- **"What's my home worth?"**: homeowners pick a neighborhood, type of home,
  size and condition, and get a price range from the price per square foot
  of similar homes the agency is selling. The figures roll to their new
  values, and beside it the agency offers a proper valuation by phone or
  email.
- **Saved homes**: a heart on every home. Saved homes are kept in the browser
  (`localStorage`), counted in the header, and shown on their own with one
  tap.
- **Home of the week**: one listing on a dark band, with a big photo that
  slowly drifts closer, thumbnails and arrows to flip through the rest, its
  facts, the listing agent and the estimated monthly payment. "Book a
  viewing" picks it in the viewing form and "All details" opens its dialog.
- **A page for every home**: a native `<dialog>` with a photo gallery (arrow
  keys, thumbnails), the home's facts, price per square foot, the listing
  agent and an estimated monthly payment.
- **Mortgage calculator**: sliders for price, down payment and interest rate,
  a 15- or 30-year term, and a breakdown of principal and interest, property
  tax, insurance and HOA. The monthly total rolls to its new value as you
  slide. Any home can open the calculator with its own price, and the result
  links back to the homes you could afford.
- **Viewing requests**: a Server Action checks every field. Viewings are
  booked from tomorrow, up to 30 days ahead, Monday to Saturday, and
  Saturday viewings finish by 4 PM, all worked out in San Diego's time zone
  (`America/Los_Angeles`). Errors appear next to each field, focus moves to
  the first problem, and the home you picked stays picked.
- **Neighborhood guides and agents**: each neighborhood shows how many homes
  are for sale and from what price, worked out from the listings. Agent cards
  have photos that wipe into view and sales that count up. The
  neighborhoods slide sideways while their section holds still.
- **Open the door**: a front door on a dark porch. As you scroll, a code
  goes into the keypad lock, its light turns green, the handle goes down and
  the door swings in on its hinge. Warm light spills across the step, then
  the room grows through the doorway to fill the screen under "Welcome
  home." (`realty/door-scene.tsx`).
- **Flip through a home from its card**: with a mouse, sliding across a
  home's photo shows each of its photos in turn, with bars along the bottom
  showing which one is up. The extra photos only load once the pointer
  arrives.
- **One shared state for the page**: the search, saved homes, calculator and
  the home picked for a viewing live in a small store read with
  `useSyncExternalStore`, so sections far apart on the page stay in step.
- **Its own light theme in one class**: `.theme-marlow` in `globals.css`
  remaps the shared tokens to light colours, and sets `color-scheme: light`
  so form controls match.

## Engineering highlights

| Area | What I did |
| --- | --- |
| **Performance** | Every page is prerendered as static HTML. Only interactive pieces are Client Components. Sections stay Server Components and opt in to animation with `data-` attributes, which one small client component (`page-motion.tsx`) picks up. The hero intro is plain CSS, so the main content shows at first paint, and the scroll animations are set up in small slices so the page never freezes: only what shapes the page (held sections, headings split into lines) is set up as it opens, and everything else, the door and pass-card scenes included, as it comes within a screen of view. Images go through `next/image` with blur placeholders and responsive `sizes`. The liquid film and the hero's knot are pictures rendered ahead of time, cached for a year, fetched after the page has loaded and decoded off the main thread, a few at a time, keeping only the ones near the current frame in memory, and drawing only while the film is within a screen of view. Scroll effects touch only what's on screen, endless loops (the word strips, the hero's tabs, the map's glow) are played by the browser or paused out of sight, the reading-progress bar is filled by the browser from the scroll itself where it can, and finished entrance animations clear their transforms, so a phone has little to redo on each frame of a scroll. Fonts are self-hosted with `next/font`. |
| **Accessibility** | Semantic landmarks, a skip link, labelled form controls with `aria-invalid` and `aria-describedby`, keyboard support for every widget, visible focus styles and `prefers-reduced-motion` support. |
| **SEO** | Metadata API, an Open Graph image per page, `sitemap.xml`, `robots.txt`, and JSON-LD structured data with opening hours (`Restaurant`, `ExerciseGym` and `RealEstateAgent`). |
| **Security** | Every page is sent with security headers (`next.config.ts`): a Content Security Policy that only lets in scripts, styles, fonts and pictures from the site itself, sends forms only to the site and stops other sites showing it in a frame, plus `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and a `Permissions-Policy` that turns off the camera, microphone and location. Keys and the database connection stay on the server, queries are parameterised, forms are validated on the server with a honeypot for bots, and the review approval link holds a random token whose hash is all the database keeps. |
| **Testing** | Unit tests in Vitest for the liquid film's scroll timing and which picture to show, which frame the hero's knot shows as it turns and scrolls, the opening-hours logic, booking, the tasting menu's prices and booking note, pickup orders, newsletter, contact and review validation, menu filtering, the contact form's server action (with Resend mocked), email typo suggestions and the email domain check, which links play the page curtain, the gym's timetable booking, pricing, plan quiz and free-week validation, and the real estate site's listing filters, map, mortgage maths, home value estimate and viewing-request rules. |
| **Maintainability** | Content is kept apart from the UI. Restaurant details live in `src/data/site.ts` and menu items in `src/data/menu.ts`; the gym's details, classes, timetable and plans live in `src/data/gym.ts`; the agency's homes, neighborhoods and agents live in `src/data/realty.ts`. Business rules are pure functions in `src/lib`, shared by the server action and the tests. |

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Server Actions, Cache Components)
- React 19 (`useActionState`, `useSyncExternalStore`)
- TypeScript
- Tailwind CSS v4
- [GSAP](https://gsap.com) with ScrollTrigger, SplitText, Flip, DrawSVG and ScrambleText
- [Lenis](https://github.com/darkroomengineering/lenis) for smooth scrolling (there's no CSS
  `scroll-behavior: smooth`: it would turn Next.js's and GSAP's instant
  scrolls into glides, and a page opened from halfway down another could
  land mid-page)
- [Resend](https://resend.com) for the contact form's and reviews' email
- Postgres ([Neon](https://neon.com)) for client reviews, through `pg`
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
that environment, misnamed, or empty). It never shows the key. It also says
whether the email address check gets real answers from DNS there, and
whether messages go to `CONTACT_TO_EMAIL` or the public address (without
showing either).

| Variable | What it does |
| --- | --- |
| `RESEND_API_KEY` | Lets the site send email through Resend. Required for the form to send. |
| `CONTACT_TO_EMAIL` | Optional. The inbox that form messages and new-review emails go to. Leave it unset to use the public address in `src/data/portfolio.ts`. Until you verify a domain in Resend, set it to the email on your Resend account if that's a different address: Resend's test sender delivers nowhere else. |
| `CONTACT_FROM_EMAIL` | Optional. The address the emails come from. Until you verify a domain in Resend, leave it unset: mail comes from `onboarding@resend.dev`, which Resend only delivers to the email on your Resend account. |

### Client reviews

Reviews are stored in Postgres. On Vercel, open the project's **Storage** tab,
create a **Neon** database and connect it to the project: that adds
`DATABASE_URL`. Then redeploy. The reviews table is created on first use;
there's nothing to run by hand.

New reviews email a link to the address in `src/data/portfolio.ts` (or
`CONTACT_TO_EMAIL`, if set), through
the same Resend setup as the contact form. The link opens a page where you
publish or delete the review. Keep those emails to yourself: anyone with the
link can do the same.

Without a database the section still shows and invites reviews, but sending
one shows "couldn't be sent, email me instead".

| Variable | What it does |
| --- | --- |
| `DATABASE_URL` | The Postgres connection string. Set by the Neon integration. `POSTGRES_URL` works too. |

## Project structure

```
src/
├── app/
│   ├── page.tsx           # The portfolio homepage
│   ├── layout.tsx         # Fonts, shared metadata, the skip link, smooth scrolling, the page curtain and cursor
│   ├── case-studies/[slug]/ # A case study per project
│   ├── work/
│   │   ├── cinder-sorrel/ # Project 1: its page, metadata, icon and share image
│   │   ├── volt/          # Project 2: page, fonts and theme (layout), free-week action, icon, share image
│   │   └── marlow-reed/   # Project 3: page, fonts and theme (layout), viewing-request action, icon, share image
│   ├── actions.ts         # Server Actions: the contact form, booking and the newsletter
│   ├── review-actions.ts  # Server Actions: leaving a review, and publishing or deleting one
│   ├── reviews/moderate/  # The private page review emails link to
│   ├── privacy/           # The privacy policy
│   ├── globals.css        # Tailwind theme, design tokens, animations
│   └── not-found.tsx, robots.ts, sitemap.ts, icon.svg, opengraph-image.jpg
├── components/
│   ├── portfolio/         # Homepage and case study sections, the contact and review forms, and the phone video player
│   ├── order/             # The restaurant's pickup ordering: bag, order bar and order panel
│   ├── gym/               # The gym's sections: timetable, pricing, free-week form and the rest
│   ├── realty/            # The agency's sections: home search, home dialog, calculator, viewing form and the rest
│   ├── page-motion.tsx    # GSAP scroll animation, shared by every page
│   ├── page-curtain.tsx   # The curtain between pages (colours and names in lib/curtain.ts)
│   ├── cursor.tsx         # The ring that trails the mouse, and the card spotlights
│   ├── pointer-glow.tsx   # The light that trails the mouse, and the tap glow and button press on phones
│   ├── type-band.tsx      # Giant words and photos that slide with the scroll (each project picks its own)
│   ├── roll-text.tsx      # Menu link labels that roll on hover
│   ├── embers.tsx         # The sparks over the restaurant's hero
│   ├── rising-words.tsx   # Hero titles whose letters fly in (CSS, no JavaScript needed)
│   ├── expand-scene.tsx   # A photo that grows to fill the screen as two words slide apart
│   ├── cloche.tsx         # The restaurant's lid that lifts off a dish as you scroll
│   ├── liquid-film/       # The liquid film: each site's scene and colours, and the scroll section that plays its pictures
│   ├── smooth-scroll.tsx  # Lenis smooth scrolling (mouse and trackpad) and in-page link glides
│   └── …                  # One file per restaurant section, shared UI and icons
├── data/
│   ├── portfolio.ts       # My details, services, packages, FAQ and the list of projects
│   ├── case-studies.ts    # Each project's case study: brief, features, design, build, scores
│   ├── site.ts, menu.ts, content.ts, tasting.ts  # The restaurant's details and content
│   ├── gym.ts             # The gym's details, classes, coaches, timetable and plans
│   └── realty.ts          # The agency's details, homes, neighborhoods and agents
├── lib/                   # Pure logic (hours, validation, filters), tests, the GSAP setup and the reviews database
└── assets/                # Photos and screenshots (case-studies/ has the feature shots, film/ the liquid film's stills), imported statically for blur placeholders
public/work/               # Each project's phone screen recording and its poster
public/film/v1/            # The liquid film's pictures: <scene>/<1080 or 720>/000.webp to 096.webp
public/orb/v1/             # The hero knot's pictures: <800 or 480>/000.webp to 047.webp
scripts/liquid-film/       # The film's WebGL shader, and the script that renders its pictures
scripts/hero-knot/         # The hero knot's three.js scene, and the script that renders its pictures
```

## The liquid film

The film is drawn by a WebGL shader (`scripts/liquid-film/shader.ts`): it
traces a liquid surface through the scene for every pixel. That looks great
but is too much work for many phones and tablets to do 60 times a second, so
the site doesn't run it. Instead, `scripts/liquid-film/render.mts` renders
each scene ahead of time, in a headless Chromium: 97 square pictures from
start to finish, drawn at twice the size and scaled down so the edges are
smooth, saved as WebP at 1080px and 720px. It also saves the last picture as
the still in `src/assets/film/`.

The section (`src/components/liquid-film/liquid-film.tsx`) then just shows
the picture for the current scroll position on a canvas, blending into the
next one in between.

To render them again after changing the shader or a scene's colours
(it takes a few minutes a scene; Playwright isn't a dependency of the site):

```bash
npm i -g playwright tsx
NODE_PATH=$(npm root -g) npx tsx scripts/liquid-film/render.mts            # every scene
NODE_PATH=$(npm root -g) npx tsx scripts/liquid-film/render.mts studio     # one scene
NODE_PATH=$(npm root -g) npx tsx scripts/liquid-film/render.mts studio --stills 0.2,0.5 --out /tmp/film  # a few stills to look at
```

The pictures are cached for a year, so when they change, render them into a
new folder (`v2`) and change the path in `filmFramePath` in
`src/lib/liquid-film.ts`.

The hero's knot works the same way: `scripts/hero-knot/scene.js` is a
three.js scene (a polished copper knot in a dark studio of soft lights), and
`render.mts` draws one loop of it, 48 frames with see-through backgrounds,
into `public/orb/v1`, and the first frame as the still in
`src/assets/hero/knot.webp`. It takes about a minute:

```bash
npm i --no-save three esbuild
NODE_PATH=$(npm root -g) npx tsx scripts/hero-knot/render.mts
```

When they change, bump the folder in `knotFramePath` in `src/lib/hero-knot.ts`.

## Adding a project

1. Build the site in `src/app/work/<name>/page.tsx`. Its metadata goes in the
   page, and its own `icon.svg` and `opengraph-image.jpg` sit beside it.
2. Add a desktop screenshot to `src/assets/portfolio/`, and a phone screen
   recording with a poster frame to `public/work/<name>/`.
3. Add an entry to `projects` in
   [`src/data/portfolio.ts`](src/data/portfolio.ts). The homepage and the
   sitemap pick it up from there.
4. Add its case study to
   [`src/data/case-studies.ts`](src/data/case-studies.ts), with screenshots of
   its main features in `src/assets/case-studies/`. Leave `scores` as `null`
   until the live page has been measured with Lighthouse.

## Making it your own

My name, email, services and the "How it works" steps are in
[`src/data/portfolio.ts`](src/data/portfolio.ts). Contact form messages go to
the email set there.

For the restaurant, its details (name, address, phone, opening hours and time
zone) are in [`src/data/site.ts`](src/data/site.ts). Menu items and dietary
tags are in [`src/data/menu.ts`](src/data/menu.ts). The colour palette is set
by the `@theme` tokens at the top of
[`src/app/globals.css`](src/app/globals.css).

For the gym, everything (address, hours, classes, coaches, the weekly
timetable and plan prices) is in [`src/data/gym.ts`](src/data/gym.ts), and
its colours and fonts are the `.theme-volt` block in `globals.css`.

For the real estate agency, the agency's details, homes, neighborhoods and
agents are in [`src/data/realty.ts`](src/data/realty.ts). The calculator's
tax and insurance rates are at the top of
[`src/lib/mortgage.ts`](src/lib/mortgage.ts), and its colours and fonts are
the `.theme-marlow` block in `globals.css`.

The booking form is a demo and doesn't store anything. To take real bookings,
save the validated booking in `requestReservation` (`src/app/actions.ts`) and
send a confirmation email from there.

## Credits

- Photography from [Unsplash](https://unsplash.com), used under the
  [Unsplash License](https://unsplash.com/license).
- Animation by [GSAP](https://gsap.com), used under its free
  [Standard License](https://gsap.com/standard-license). Smooth scrolling by
  [Lenis](https://github.com/darkroomengineering/lenis) (MIT). The production build
  strips comments, so GSAP's copyright notice (and the other libraries') is
  kept in [`public/third-party-notices.txt`](public/third-party-notices.txt).
- Cinder & Sorrel, its staff and its reviews are fictional. So are VOLT
  Strength Club, its coaches and its members, and Marlow & Reed, its homes,
  agents and clients (the neighborhoods are real). The restaurant's pickup
  orders, the gym's timetable bookings and free-week passes, and the
  agency's viewing requests are a demo: nothing is stored, sent or charged.

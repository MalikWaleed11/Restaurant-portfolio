import type { StaticImageData } from "next/image";
import restBooking from "@/assets/case-studies/cinder-sorrel-booking.jpg";
import restMenu from "@/assets/case-studies/cinder-sorrel-menu.jpg";
import restOrder from "@/assets/case-studies/cinder-sorrel-order.jpg";
import realtyMap from "@/assets/case-studies/marlow-reed-map.jpg";
import realtyMortgage from "@/assets/case-studies/marlow-reed-mortgage.jpg";
import realtySearch from "@/assets/case-studies/marlow-reed-search.jpg";
import realtyValue from "@/assets/case-studies/marlow-reed-value.jpg";
import gymPricing from "@/assets/case-studies/volt-pricing.jpg";
import gymQuiz from "@/assets/case-studies/volt-quiz.jpg";
import gymTimetable from "@/assets/case-studies/volt-timetable.jpg";

/**
 * The case study behind each project in `projects` (data/portfolio.ts),
 * matched by slug. Everything here describes what the live site really does.
 *
 * The projects are concept sites, not client work, and each page says so.
 * Speed scores are Google Lighthouse results for the live project page (on
 * its default simulated phone), the middle of three runs in each category. A
 * project shows none until they've been measured.
 */
export type CaseStudy = {
  slug: string;
  /** One line under the project's name. */
  headline: string;
  /** Says plainly that the business is made up, and why the site exists. */
  concept: string;
  brief: readonly { title: string; text: string }[];
  features: readonly Feature[];
  design: {
    summary: string;
    palette: readonly { name: string; hex: string }[];
    fonts: readonly { name: string; use: string }[];
  };
  /** How it's built, in plain words. */
  build: readonly string[];
  /** Automated tests that check this site's own rules. */
  tests: number;
  scores: Scores | null;
};

export type Feature = {
  title: string;
  text: string;
  why: string;
  image: StaticImageData;
  alt: string;
};

/** Lighthouse category scores (0–100) for the live page, on a simulated phone: the middle of three runs. */
export type Scores = {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  /** When they were measured, as YYYY-MM-DD. */
  measured: string;
};

export const caseStudies: readonly CaseStudy[] = [
  {
    slug: "cinder-sorrel",
    headline:
      "A restaurant site that makes people hungry, then lets them book a table or order dinner for pickup.",
    concept:
      "Cinder & Sorrel is a made-up restaurant in Portland, Oregon. I designed and built the whole site to show what a real restaurant could have.",
    brief: [
      {
        title: "The goal",
        text: "Turn people who find the restaurant on their phone into guests: show the food, answer the usual questions, and take bookings and orders without a phone call.",
      },
      {
        title: "Who it's for",
        text: "Locals deciding where to eat tonight and visitors planning ahead. Most of them are on a phone, often using one hand.",
      },
      {
        title: "What it needed",
        text: "A menu that's easy to scan, opening hours that are always right, table booking, pickup orders, and a feel that matches a candlelit, wood-fired kitchen.",
      },
    ],
    features: [
      {
        title: "A menu you can filter",
        text: "Dishes are grouped into starters, mains, desserts and drinks, each with its price. One tap shows only vegetarian, vegan or gluten-free dishes, and the filters can be combined.",
        why: "Guests check the menu before they book. People with allergies find what they can eat in seconds, instead of calling to ask.",
        image: restMenu,
        alt: "The Cinder & Sorrel menu showing mains, filtered to gluten-free dishes, with a plus button on each dish",
      },
      {
        title: "Ordering for pickup",
        text: "Tap + on any dish to start an order. The bag keeps a running total, survives closing the page, and only offers pickup times when the kitchen is open and has time to cook.",
        why: "Takeout orders come straight to the restaurant instead of through a delivery app, and the kitchen never gets an order it can't make in time.",
        image: restOrder,
        alt: "The pickup order panel with two dishes, a $52 total, a pickup time of 5:45 PM and the customer's name filled in",
      },
      {
        title: "Table booking that checks itself",
        text: "Guests pick a date, time and party size. A closed day offers no times and says why, same-day bookings need an hour's notice, and any mistake is explained next to its field.",
        why: "Fewer calls back and forth, and no bookings for a night the restaurant is closed.",
        image: restBooking,
        alt: "The booking form with a Monday chosen: the time menu reads “Closed that day” and a note says the restaurant is closed on Mondays",
      },
    ],
    design: {
      summary:
        "Warm and dark, like the dining room at night: an ember orange for anything you can tap, cream text, a soft film grain over the photos and a heavy, condensed grotesque for the headlines.",
      palette: [
        { name: "Charcoal", hex: "#0f0d0b" },
        { name: "Cream", hex: "#f4ecdd" },
        { name: "Ember", hex: "#e8873a" },
        { name: "Thyme", hex: "#9db387" },
      ],
      fonts: [
        { name: "Bricolage Grotesque", use: "Headlines" },
        { name: "Geist", use: "Everything else" },
      ],
    },
    build: [
      "The opening hours drive everything: the “Open now” badge, booking times and pickup times all read the same hours, in Portland time.",
      "Bookings and orders are checked on the server with the same rules the automated tests check.",
      "Structured data tells Google it's a restaurant, with its hours, address and type of food.",
      "Scroll animation with GSAP and smooth scrolling with Lenis, switched off for anyone who prefers less motion.",
      "Works with a keyboard and screen readers: tabs, the photo viewer and the order panel move focus where you'd expect.",
    ],
    tests: 35,
    scores: { performance: 100, accessibility: 100, bestPractices: 100, seo: 100, measured: "2026-12-10" },
  },
  {
    slug: "volt",
    headline:
      "A bold gym site that turns visitors into members: a timetable you can book from, clear prices and a free week.",
    concept:
      "VOLT Strength Club is a made-up gym in East Austin, Texas. I designed and built the whole site to show what a real gym could have.",
    brief: [
      {
        title: "The goal",
        text: "Get new people through the door for a free week, and make it easy for members to book their classes.",
      },
      {
        title: "Who it's for",
        text: "People who want to get stronger, from complete beginners to regular lifters, comparing gyms on their phone.",
      },
      {
        title: "What it needed",
        text: "A timetable people can book from, clear prices, a way to help undecided visitors choose, and a look with real energy.",
      },
    ],
    features: [
      {
        title: "A timetable you can book from",
        text: "Day tabs open on today, filters narrow it to one kind of class, and each class shows its coach, length and how many spots are left. Booking takes one tap, and full classes can't be booked.",
        why: "Members check the timetable more than any other page, and seeing the spots left tells them when to book.",
        image: gymTimetable,
        alt: "The VOLT timetable on Monday: a 6 AM strength class marked as booked with one spot left, and a full 7:15 HIIT class",
      },
      {
        title: "A quiz that suggests a plan",
        text: "Four quick questions: the visitor's goal, how often they'll train, how they like to train and their experience. The answer is a membership, the reasons for it, the classes to start with and the cost per session.",
        why: "Undecided visitors get a clear next step instead of comparing plans on their own, and one tap carries their goal into the free-week form.",
        image: gymQuiz,
        alt: "The plan finder's result: the Unlimited plan at $89 a month, three reasons it fits, and Strength and Core classes to start with",
      },
      {
        title: "Prices with a monthly or yearly switch",
        text: "Three plans side by side. Switch to yearly and every price updates, with the year's total and the saving worked out for each plan.",
        why: "Clear prices build trust, and showing the saving gives people a reason to commit for longer.",
        image: gymPricing,
        alt: "VOLT's three membership plans on yearly billing: Open gym $41, Unlimited $74 and Coached $183 a month, each with its saving",
      },
    ],
    design: {
      summary:
        "Loud and confident, like a poster on the gym wall: near-black, an electric lime for anything you can tap, and tall condensed type in capitals.",
      palette: [
        { name: "Black", hex: "#0a0b09" },
        { name: "Bone", hex: "#eef2e4" },
        { name: "Volt", hex: "#c6f432" },
        { name: "Steel", hex: "#a2a895" },
      ],
      fonts: [
        { name: "Anton", use: "Headlines" },
        { name: "Archivo", use: "Everything else" },
      ],
    },
    build: [
      "The timetable, prices and quiz run on plain functions covered by automated tests, so the numbers on the page are always right.",
      "“Today” and the opening hours follow Austin time, wherever the visitor is.",
      "Structured data tells Google it's a gym, with its hours, address and price range.",
      "The free-week form is checked on the server, and the quiz can fill in the visitor's goal.",
      "Works with a keyboard and screen readers, and the motion switches off for anyone who prefers less.",
    ],
    tests: 33,
    scores: { performance: 90, accessibility: 100, bestPractices: 100, seo: 100, measured: "2026-12-10" },
  },
  {
    slug: "marlow-reed",
    headline:
      "A calm real estate site where buyers search, compare and book viewings, and sellers get a first price.",
    concept:
      "Marlow & Reed is a made-up real estate agency in San Diego, California. I designed and built the whole site to show what a real agency could have. The homes are examples.",
    brief: [
      {
        title: "The goal",
        text: "Help buyers find homes they'd like to see, give sellers a reason to get in touch, and make a small agency look as polished as the big ones.",
      },
      {
        title: "Who it's for",
        text: "Buyers browsing homes in the evening, usually on a phone, and homeowners wondering what their place is worth.",
      },
      {
        title: "What it needed",
        text: "Home search with filters, photos and details for every home, a map, a mortgage calculator, a home value estimate and viewing requests.",
      },
    ],
    features: [
      {
        title: "Search, filters and saved homes",
        text: "Filter by neighborhood, bedrooms, price and type, sort the results, and save favorites with the heart. Every home opens with a photo gallery and its details.",
        why: "Buyers narrow a long list down quickly and can come back to the homes they liked.",
        image: realtySearch,
        alt: "Marlow & Reed's home search filtered to houses, showing 9 of 12 homes, with one home saved",
      },
      {
        title: "A map of every home",
        text: "Switch the list to a map of San Diego. Each pin shows a price, previews the home when you point at it and opens it with a tap. Tap a neighborhood's name to see only its homes.",
        why: "Location is a buyer's first question, and a map answers it at a glance.",
        image: realtyMap,
        alt: "A map of the San Diego coast with price pins in Encinitas, La Jolla, Point Loma and North Park, and a preview card for a $1,295,000 townhouse",
      },
      {
        title: "A mortgage calculator",
        text: "Sliders for the price, down payment and interest rate show the monthly payment with property tax and insurance included. Any home can send its price straight to the calculator.",
        why: "Buyers see what a home would really cost each month, not just its price.",
        image: realtyMortgage,
        alt: "The mortgage calculator: a $1.5 million home with 20% down at 6.25% comes to $9,139 a month, split into loan, tax and insurance",
      },
      {
        title: "What's my home worth?",
        text: "Homeowners choose their neighborhood, type of home, size and condition, and get a price range based on the price per square foot of the homes the agency is selling now.",
        why: "A quick, honest estimate gives sellers a reason to ask for a proper valuation.",
        image: realtyValue,
        alt: "The home value estimate for an updated 2,200 square foot house in Point Loma: $2M to $2.3M, based on three houses for sale there",
      },
    ],
    design: {
      summary:
        "Light and calm, like a well-staged home: warm paper, a deep green for anything you can tap, a touch of brown and a tight, modern grotesque for the headlines.",
      palette: [
        { name: "Paper", hex: "#f6f2ec" },
        { name: "Ink", hex: "#1c2320" },
        { name: "Green", hex: "#1f4a3c" },
        { name: "Walnut", hex: "#8a5a2b" },
      ],
      fonts: [
        { name: "Inter Tight", use: "Headlines and prices" },
        { name: "Manrope", use: "Everything else" },
      ],
    },
    build: [
      "Search, the mortgage maths, the valuation and the map all run on plain functions covered by automated tests.",
      "Viewing requests follow the agency's calendar: from tomorrow up to 30 days ahead, no Sundays, and Saturday viewings by 4 PM.",
      "Structured data tells Google it's a real estate agency, with its agents, address, hours and the areas it covers.",
      "Saved homes stay saved on the visitor's device, with no account needed.",
      "Works with a keyboard and screen readers, and the motion switches off for anyone who prefers less.",
    ],
    tests: 37,
    scores: { performance: 90, accessibility: 100, bestPractices: 100, seo: 100, measured: "2026-12-10" },
  },
];

export const findCaseStudy = (slug: string) => caseStudies.find((c) => c.slug === slug);

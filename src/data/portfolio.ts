import type { StaticImageData } from "next/image";
import cinderSorrelDesktop from "@/assets/portfolio/cinder-sorrel-desktop.jpg";
import marlowReedDesktop from "@/assets/portfolio/marlow-reed-desktop.jpg";
import voltDesktop from "@/assets/portfolio/volt-desktop.jpg";

/**
 * Everything on the portfolio homepage that's about me or my work. Edit here;
 * the components only lay it out.
 */
export const me = {
  name: "Malik Waleed",
  role: "Web designer & developer",
  email: "malikwaleed.design@gmail.com",
  github: "https://github.com/malikwaleed11",
  repo: "https://github.com/malikwaleed11/restaurant-portfolio",
  description:
    "Malik Waleed designs and builds fast, animated websites for businesses that want to stand out. See his work and start a project.",
} as const;

/**
 * The copyright line in every site's footer. The year is when the sites were
 * first published, so it stays 2026.
 */
export const copyright = `© 2026 ${me.name}`;

/** Opens the visitor's email app with a subject line already filled in. */
export const hireHref = `mailto:${me.email}?subject=${encodeURIComponent("New website project")}`;

export const portfolioNav = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#process", label: "Process" },
  { href: "#about", label: "About" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
] as const;

export const skills = [
  "Web design",
  "Development",
  "Scroll animation",
  "Mobile-first",
  "Fast loading",
  "Set up for Google",
  "Accessible",
] as const;

export const services = [
  {
    title: "Custom design",
    text: "No templates. Every site is designed from scratch around your brand, your photos and your customers.",
    icon: "design",
  },
  {
    title: "Built to be fast",
    text: "Modern code (Next.js and React) that loads in a blink, so people stay instead of waiting.",
    icon: "speed",
  },
  {
    title: "Motion that stops the scroll",
    text: "Smooth, tasteful animation that brings the page to life, and switches off for anyone who prefers less motion.",
    icon: "motion",
  },
  {
    title: "Made for phones",
    text: "Most of your customers are on their phone, so every layout is designed for small screens first.",
    icon: "phone",
  },
  {
    title: "Bookings and forms",
    text: "Table bookings, class sign-ups, orders and enquiries, with forms that check every field before they're sent.",
    icon: "booking",
  },
  {
    title: "Found on Google",
    text: "Page titles, share previews, a sitemap and details Google understands, set up from day one.",
    icon: "search",
  },
] as const;

/** How a project goes, step by step (the same four the liquid film plays). */
export const steps = [
  {
    title: "Idea",
    text: "You tell me about your business: what you do, who your customers are and what the site needs to do.",
  },
  {
    title: "Shape",
    text: "I design it around your brand and your customers, phones first, and you see it before anything is built.",
  },
  {
    title: "Build",
    text: "I build it fast and animated, and you see it take shape along the way and give feedback.",
  },
  {
    title: "Launch",
    text: "Your site goes live on your own address, set up for Google and ready for customers.",
  },
] as const;

/** The tools behind the sites, for the second strip under the hero. */
export const tools = [
  "Next.js",
  "React",
  "TypeScript",
  "Tailwind CSS",
  "GSAP",
  "WebGL",
  "Postgres",
  "Vercel",
] as const;

/**
 * Numbers under the hero. Only true ones: the sites are on this domain, and
 * the scores are the live Lighthouse results in data/case-studies.ts.
 */
export const stats = [
  { value: "3", label: "Working demo sites" },
  { value: "100", label: "Accessibility score, every site" },
  { value: "0", label: "Templates used" },
] as const;

/** The "at a glance" card in the About section. */
export const glance = [
  { label: "Role", value: "Web designer & developer" },
  { label: "Builds with", value: "Next.js, React, TypeScript" },
  { label: "Known for", value: "Fast, animated sites" },
  { label: "Made for", value: "Restaurants, gyms, real estate & more" },
  { label: "Status", value: "Open to new projects" },
] as const;

/**
 * What a client can hire me for. No prices: every quote follows a chat, and
 * the "Ask about" buttons start the contact form with the package's name.
 */
export const packages = [
  {
    name: "Starter",
    tagline: "A one-page site that makes a great first impression.",
    bestFor: "New businesses, or anyone whose site is out of date.",
    features: [
      "A custom one-page design, built around your brand",
      "Designed for phones first",
      "Smooth scroll animation",
      "A contact form that goes straight to your inbox",
      "Set up for Google: titles, share previews and a sitemap",
    ],
  },
  {
    name: "Business",
    tagline: "A site that takes bookings and sign-ups for you.",
    bestFor: "Restaurants, gyms, salons, studios and clinics.",
    features: [
      "Everything in Starter",
      "Bookings, reservations or sign-ups that check every field",
      "Menus, timetables or price lists people can filter",
      "Photo galleries, reviews and team profiles",
      "Details Google understands: hours, address and contact",
    ],
    featured: true,
  },
  {
    name: "Custom",
    tagline: "Tools built around how your business works.",
    bestFor: "Shops, agencies and anything with search or ordering.",
    features: [
      "Everything in Business",
      "Search and filters, saved favourites and detail pages",
      "Calculators, quizzes and online ordering",
      "More pages and sections as you grow",
      "Animation that makes the brand feel premium",
    ],
  },
] as const;

/** The packages' "Ask about" buttons send this to the contact form. */
export const PACKAGE_EVENT = "portfolio:package";
export const packageMessage = (name: string) =>
  `Hi Malik, I'm interested in the ${name} package. My business is `;

export const faqs = [
  {
    question: "How much does a website cost?",
    answer:
      "It depends on what the site needs to do: a one-page site costs less than one with bookings or search. Tell me about your business and I'll send a clear quote, so you know the full cost before any work starts. Asking for a quote is free.",
  },
  {
    question: "How long does it take?",
    answer:
      "That depends on the size of the site too. Your quote comes with a timeline, and you see the site take shape along the way, so there are no surprises at the end.",
  },
  {
    question: "What do I need to get started?",
    answer:
      "A short description of your business and what you want the site to do. Your logo, photos and details (hours, prices, how people reach you) help, but don't worry if you don't have everything ready: we'll work out what's needed together.",
  },
  {
    question: "Will it look good on phones?",
    answer:
      "Yes. Most of your customers will visit on a phone, so every layout is designed for small screens first. Open any of the projects above on your phone and try it.",
  },
  {
    question: "Can customers book or order through the site?",
    answer:
      "Yes. The projects above take table bookings, class bookings, free-week sign-ups and viewing requests, and every form checks what people type before it's sent. On your site, those requests can land straight in your inbox. (In the demos, nothing is sent.)",
  },
  {
    question: "Will people find me on Google?",
    answer:
      "Every site is set up for search engines from day one: page titles and descriptions, share previews for social media, a sitemap, and structured data that tells Google your business type, hours and address. Rankings build over time, and reviews and a Google Business Profile help too.",
  },
  {
    question: "Can you put it on my own web address?",
    answer:
      "Yes. I can set up the hosting and connect your domain, so the site goes live at your own address, like yourbusiness.com.",
  },
  {
    question: "Can I change things after launch?",
    answer:
      "Yes. A site can grow with your business: new sections, pages or features can be added later. Just tell me what you need.",
  },
] as const;

export type Project = {
  slug: string;
  kind: string;
  name: string;
  summary: string;
  features: readonly string[];
  stack: readonly string[];
  href: string;
  source: string;
  /** The soft glow behind the screenshots, in the project's own colour. */
  glow: string;
  /** A desktop screenshot, and a phone screen recording (files in /public). */
  media: {
    desktop: StaticImageData;
    desktopAlt: string;
    video: string;
    poster: string;
    videoLabel: string;
  };
};

export const projects: readonly Project[] = [
  {
    slug: "cinder-sorrel",
    kind: "Restaurant website",
    name: "Cinder & Sorrel",
    summary:
      "A one-page site for a wood-fired restaurant: an interactive menu, online table booking, ordering for pickup, a photo gallery and smooth scroll animation throughout.",
    features: [
      "Interactive menu with dietary filters",
      "Pickup ordering with a live total",
      "Table booking that checks every field",
      "Scroll animation with GSAP",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    href: "/work/cinder-sorrel",
    source: "https://github.com/malikwaleed11/restaurant-portfolio",
    glow: "rgb(232 135 58 / 0.18)",
    media: {
      desktop: cinderSorrelDesktop,
      desktopAlt:
        "The Cinder & Sorrel homepage on a laptop: a candlelit plate and the headline “Cooked over fire, served with heart.”",
      video: "/work/cinder-sorrel/tour.mp4",
      poster: "/work/cinder-sorrel/tour-poster.jpg",
      videoLabel:
        "Screen recording of the Cinder & Sorrel site on a phone: scrolling, filtering the menu and booking a table",
    },
  },
  {
    slug: "volt",
    kind: "Gym website",
    name: "VOLT Strength Club",
    summary:
      "A bold site for a strength and conditioning gym: a live class timetable you can book from, a quiz that suggests a plan, pricing with a monthly or yearly switch, coach profiles and a free-week sign-up.",
    features: [
      "Class timetable with day tabs, filters and booking",
      "A quiz that suggests the right plan",
      "Monthly / yearly pricing switch",
      "Free-week sign-up that checks every field",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    href: "/work/volt",
    source: "https://github.com/malikwaleed11/restaurant-portfolio",
    glow: "rgb(198 244 50 / 0.14)",
    media: {
      desktop: voltDesktop,
      desktopAlt:
        "The VOLT Strength Club homepage on a laptop: a woman pressing a barbell overhead and the headline “Stronger every week.”",
      video: "/work/volt/tour.mp4",
      poster: "/work/volt/tour-poster.jpg",
      videoLabel:
        "Screen recording of the VOLT gym site on a phone: browsing classes, booking from the timetable and claiming a free week",
    },
  },
  {
    slug: "marlow-reed",
    kind: "Real estate website",
    name: "Marlow & Reed",
    summary:
      "A calm, light site for a San Diego real estate agency: home search with filters and a map, a photo gallery for every home, a mortgage calculator, a home value estimate and viewing requests.",
    features: [
      "Home search with filters, a map and saved homes",
      "Mortgage calculator that any home can feed",
      "“What's my home worth?” estimate",
      "Viewing requests that check every field",
    ],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    href: "/work/marlow-reed",
    source: "https://github.com/malikwaleed11/restaurant-portfolio",
    glow: "rgb(156 197 179 / 0.16)",
    media: {
      desktop: marlowReedDesktop,
      desktopAlt:
        "The Marlow & Reed homepage on a laptop: a modern house at dusk, the headline “Find a home that feels like yours.” and a home search bar",
      video: "/work/marlow-reed/tour.mp4",
      poster: "/work/marlow-reed/tour-poster.jpg",
      videoLabel:
        "Screen recording of the Marlow & Reed site on a phone: searching for a house, browsing its photos, trying the mortgage calculator and booking a viewing",
    },
  },
];

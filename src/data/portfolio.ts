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
  email: "malikmahxfv@gmail.com",
  github: "https://github.com/malikwaleed11",
  repo: "https://github.com/malikwaleed11/restaurant-portfolio",
  description:
    "Malik Waleed designs and builds fast, animated websites for businesses that want to stand out. See his work and start a project.",
} as const;

/** Opens the visitor's email app with a subject line already filled in. */
export const hireHref = `mailto:${me.email}?subject=${encodeURIComponent("New website project")}`;

export const portfolioNav = [
  { href: "#work", label: "Work" },
  { href: "#services", label: "Services" },
  { href: "#about", label: "About" },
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
  },
  {
    title: "Built to be fast",
    text: "Modern code (Next.js and React) that loads in a blink and is set up for Google from day one.",
  },
  {
    title: "Motion that stops the scroll",
    text: "Smooth, tasteful animation that brings the page to life, and switches off for anyone who prefers less motion.",
  },
  {
    title: "Made for phones",
    text: "Most of your customers are on their phone, so every layout is designed for small screens first.",
  },
] as const;

export const steps = [
  { title: "Tell me about your business", text: "What you do, who your customers are and what the site needs to do." },
  { title: "I design and build it", text: "You see it take shape and give feedback along the way." },
  { title: "Launch", text: "Your site goes live, fast and ready for customers." },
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
      "A one-page site for a wood-fired restaurant: an interactive menu, online table booking, a photo gallery and smooth scroll animation throughout.",
    features: [
      "Interactive menu with dietary filters",
      "Table booking that checks every field",
      "Scroll animation with GSAP",
      "Fast, accessible and great on phones",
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
      "A bold site for a strength and conditioning gym: a live class timetable you can book from, pricing with a monthly or yearly switch, coach profiles and a free-week sign-up.",
    features: [
      "Class timetable with day tabs, filters and booking",
      "Monthly / yearly pricing switch",
      "Free-week sign-up that checks every field",
      "Bold type and scroll animation with GSAP",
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
      "A calm, light site for a San Diego real estate agency: home search with filters, a photo gallery for every home, a mortgage calculator, neighborhood guides and viewing requests.",
    features: [
      "Home search with filters, sorting and saved homes",
      "Photo gallery and details for every home",
      "Mortgage calculator that any home can feed",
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

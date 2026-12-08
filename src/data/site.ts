/**
 * Central place for the restaurant's details. Everything on the site reads
 * from here, so re-branding the project means editing this one file.
 */

export type DayKey = "sun" | "mon" | "tue" | "wed" | "thu" | "fri" | "sat";

/** A single service window, in 24h "HH:MM" local restaurant time. */
export type Service = { open: string; close: string; label?: string };

/** Opening hours per weekday. An empty array means closed. */
const hours: Record<DayKey, readonly Service[]> = {
  sun: [
    { open: "11:00", close: "15:00", label: "Brunch" },
    { open: "17:00", close: "21:00", label: "Dinner" },
  ],
  mon: [],
  tue: [{ open: "17:00", close: "22:00" }],
  wed: [{ open: "17:00", close: "22:00" }],
  thu: [{ open: "17:00", close: "22:00" }],
  fri: [{ open: "17:00", close: "23:00" }],
  sat: [{ open: "17:00", close: "23:00" }],
};

export const site = {
  name: "Cinder & Sorrel",
  tagline: "Wood-fired kitchen & natural wine bar",
  description:
    "Cinder & Sorrel is a wood-fired neighbourhood restaurant serving seasonal plates, live-fire cooking and natural wines. Book a table online.",
  timeZone: "America/Los_Angeles",
  founded: 2019,
  address: {
    street: "418 Cinder Lane",
    city: "Portland",
    region: "OR",
    postalCode: "97209",
    country: "US",
  },
  phone: "(503) 555-0142",
  email: "hello@cinderandsorrel.example",
  hours,
  /** Portfolio credit shown in the footer. */
  author: {
    handle: "@malikwaleed11",
    url: "https://github.com/malikwaleed11",
    repo: "https://github.com/malikwaleed11/restaurant-portfolio",
  },
} as const;

export const navLinks = [
  { href: "#story", label: "Story" },
  { href: "#menu", label: "Menu" },
  { href: "#chef", label: "Chef" },
  { href: "#gallery", label: "Gallery" },
  { href: "#private-dining", label: "Events" },
  { href: "#visit", label: "Visit" },
] as const;

import type { StaticImageData } from "next/image";
import agentAndre from "@/assets/realty/agent-andre.jpg";
import agentClaire from "@/assets/realty/agent-claire.jpg";
import agentTom from "@/assets/realty/agent-tom.jpg";
import areaEncinitas from "@/assets/realty/area-encinitas.jpg";
import areaLaJolla from "@/assets/realty/area-la-jolla.jpg";
import areaNorthPark from "@/assets/realty/area-north-park.jpg";
import areaPointLoma from "@/assets/realty/area-point-loma.jpg";
import balconyCondo from "@/assets/realty/balcony-condo.jpg";
import bedroomCalm from "@/assets/realty/bedroom-calm.jpg";
import bedroomWhite from "@/assets/realty/bedroom-white.jpg";
import bungalow from "@/assets/realty/bungalow.jpg";
import cedarGlass from "@/assets/realty/cedar-glass.jpg";
import courtyardModern from "@/assets/realty/courtyard-modern.jpg";
import craftsmanPalms from "@/assets/realty/craftsman-palms.jpg";
import diningBay from "@/assets/realty/dining-bay.jpg";
import farmhousePorch from "@/assets/realty/farmhouse-porch.jpg";
import hillsideGlass from "@/assets/realty/hillside-glass.jpg";
import kitchenModern from "@/assets/realty/kitchen-modern.jpg";
import kitchenWhite from "@/assets/realty/kitchen-white.jpg";
import laJollaModern from "@/assets/realty/la-jolla-modern.jpg";
import livingBlue from "@/assets/realty/living-blue.jpg";
import livingBright from "@/assets/realty/living-bright.jpg";
import livingDog from "@/assets/realty/living-dog.jpg";
import livingGrey from "@/assets/realty/living-grey.jpg";
import livingMinimal from "@/assets/realty/living-minimal.jpg";
import livingSunroom from "@/assets/realty/living-sunroom.jpg";
import loftCondo from "@/assets/realty/loft-condo.jpg";
import oakModern from "@/assets/realty/oak-modern.jpg";
import readingChair from "@/assets/realty/reading-chair.jpg";
import stairsGlass from "@/assets/realty/stairs-glass.jpg";
import stuccoTownhouse from "@/assets/realty/stucco-townhouse.jpg";
import whiteColonial from "@/assets/realty/white-colonial.jpg";
import type { DayKey, Service } from "@/data/site";

/**
 * Everything about Marlow & Reed, the fictional real estate agency in the
 * portfolio. The components only lay this out, so re-branding it, or adding
 * a home, means editing this file.
 */

const weekday = [{ open: "09:00", close: "18:00" }] as const;

const hours: Record<DayKey, readonly Service[]> = {
  mon: weekday,
  tue: weekday,
  wed: weekday,
  thu: weekday,
  fri: weekday,
  sat: [{ open: "10:00", close: "16:00" }],
  sun: [],
};

export const agency = {
  name: "Marlow & Reed",
  tagline: "Homes for sale in San Diego",
  description:
    "Marlow & Reed is a small real estate agency in San Diego. Browse homes for sale in La Jolla, Point Loma, Encinitas and North Park, estimate your mortgage and book a viewing online.",
  timeZone: "America/Los_Angeles",
  founded: 2012,
  address: {
    street: "88 Harbor View Lane",
    city: "San Diego",
    region: "CA",
    postalCode: "92106",
    country: "US",
  },
  phone: "(619) 555-0147",
  email: "hello@marlowreed.example",
  hours,
} as const;

export const realtyNav = [
  { href: "#homes", label: "Homes" },
  { href: "#neighborhoods", label: "Neighborhoods" },
  { href: "#mortgage", label: "Mortgage" },
  { href: "#agents", label: "Agents" },
  { href: "#contact", label: "Contact" },
] as const;

export type Photo = { src: StaticImageData; alt: string };

const photo = (src: StaticImageData, alt: string): Photo => ({ src, alt });

// Rooms that several listings share in their galleries.
const rooms = {
  livingBright: photo(livingBright, "Bright living room with a wall of framed prints and leather armchairs"),
  livingDog: photo(livingDog, "Open-plan living room with a timber staircase and a dog asleep on the rug"),
  livingGrey: photo(livingGrey, "Living room with a grey sectional sofa and a wall of glass"),
  livingMinimal: photo(livingMinimal, "Calm living room with a black sofa, a fiddle-leaf fig and a white dresser"),
  livingSunroom: photo(livingSunroom, "Sunroom-style living area with tall windows on three sides"),
  livingBlue: photo(livingBlue, "Living room with a white sofa, blue cushions and twin lamps"),
  readingChair: photo(readingChair, "A yellow reading chair beside a brass floor lamp"),
  kitchenWhite: photo(kitchenWhite, "White kitchen with a marble island and a professional range"),
  kitchenModern: photo(kitchenModern, "Modern white kitchen with stainless appliances and bar stools"),
  diningBay: photo(diningBay, "Dining table in a bay window under two pendant lights"),
  stairsGlass: photo(stairsGlass, "Floating staircase with a glass rail and a view of the pool"),
  bedroomWhite: photo(bedroomWhite, "Main bedroom in soft whites with black-framed doors to a garden"),
  bedroomCalm: photo(bedroomCalm, "Quiet bedroom with a grey headboard and bedside lamps"),
};

export type AreaId = "la-jolla" | "point-loma" | "encinitas" | "north-park";

export type Area = {
  name: string;
  blurb: string;
  tags: readonly string[];
  photo: Photo;
};

export const areas: Record<AreaId, Area> = {
  "la-jolla": {
    name: "La Jolla",
    blurb: "Cliffs, coves and some of the best sunsets on the coast.",
    tags: ["Beaches", "Top schools", "Fine dining"],
    photo: photo(areaLaJolla, "A white modern house with a black-clad upper floor in La Jolla"),
  },
  "point-loma": {
    name: "Point Loma",
    blurb: "Bay views, sailboats and quiet, tree-lined streets.",
    tags: ["Harbor", "Parks", "Close to downtown"],
    photo: photo(areaPointLoma, "A Spanish-style home with a pool and spa at sunset"),
  },
  encinitas: {
    name: "Encinitas",
    blurb: "A laid-back surf town with a farmers market every Sunday.",
    tags: ["Surf", "Gardens", "Family-friendly"],
    photo: photo(areaEncinitas, "A modern home with timber cladding and a lawn"),
  },
  "north-park": {
    name: "North Park",
    blurb: "Craft coffee, old bungalows and the city's best food scene.",
    tags: ["Walkable", "Restaurants", "Near Balboa Park"],
    photo: photo(areaNorthPark, "A narrow modern townhouse lit up at dusk"),
  },
};

export const AREA_ORDER = Object.keys(areas) as AreaId[];

export type AgentId = "claire" | "tom" | "andre";

export type Agent = {
  name: string;
  role: string;
  photo: Photo;
  phone: string;
  email: string;
  areas: readonly AreaId[];
  homesSold: number;
  bio: string;
};

export const agents: Record<AgentId, Agent> = {
  claire: {
    name: "Claire Reed",
    role: "Co-founder",
    photo: photo(agentClaire, "Claire Reed, smiling, in a grey blazer"),
    phone: "(619) 555-0162",
    email: "claire@marlowreed.example",
    areas: ["la-jolla", "encinitas"],
    homesSold: 210,
    bio: "Grew up in Encinitas, sold her first home in 2009 and still answers her own phone.",
  },
  tom: {
    name: "Tom Marlow",
    role: "Co-founder",
    photo: photo(agentTom, "Tom Marlow in glasses and a green polo shirt"),
    phone: "(619) 555-0158",
    email: "tom@marlowreed.example",
    areas: ["la-jolla", "point-loma"],
    homesSold: 260,
    bio: "A former architect who reads floor plans for fun, after twenty years selling homes here.",
  },
  andre: {
    name: "Andre Silva",
    role: "Buyer's agent",
    photo: photo(agentAndre, "Andre Silva, smiling, in a white T-shirt"),
    phone: "(619) 555-0171",
    email: "andre@marlowreed.example",
    areas: ["north-park", "point-loma"],
    homesSold: 95,
    bio: "Loves a first-time buyer: he'll walk you through every step, from pre-approval to keys.",
  },
};

export type HomeType = "house" | "townhouse" | "condo";

export const homeTypes: Record<HomeType, string> = {
  house: "House",
  townhouse: "Townhouse",
  condo: "Condo",
};

/** The home in the "Home of the week" spotlight. */
export const FEATURED_HOME_ID = "calle-serena";

export type Listing = {
  id: string;
  title: string;
  street: string;
  area: AreaId;
  type: HomeType;
  /** Asking price in US dollars. */
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  built: number;
  /** Monthly homeowners' association fee, for condos and townhouses. */
  hoa?: number;
  /** ISO date the home came on the market. */
  listed: string;
  badge?: "New" | "Price drop" | "Under offer";
  summary: string;
  features: readonly string[];
  /** The first photo is the cover. */
  photos: readonly Photo[];
  agent: AgentId;
};

export const listings: readonly Listing[] = [
  {
    id: "calle-serena",
    title: "Ocean-view modern with a pool",
    street: "7421 Calle Serena",
    area: "la-jolla",
    type: "house",
    price: 4_250_000,
    beds: 5,
    baths: 5,
    sqft: 4180,
    built: 2019,
    listed: "2026-12-04",
    badge: "New",
    summary:
      "Clean lines, floor-to-ceiling glass and a pool that faces the sunset, five minutes from La Jolla Shores.",
    features: ["Pool and spa", "Ocean views from the main suite", "Chef's kitchen", "Three-car garage"],
    photos: [
      photo(laJollaModern, "A white modern house with a pool and a glass balcony under a blue sky"),
      rooms.livingBright,
      rooms.kitchenWhite,
      rooms.bedroomWhite,
    ],
    agent: "claire",
  },
  {
    id: "vista-paloma",
    title: "Glass-walled hillside home",
    street: "2290 Vista Paloma Drive",
    area: "la-jolla",
    type: "house",
    price: 5_900_000,
    beds: 5,
    baths: 6,
    sqft: 5020,
    built: 2021,
    listed: "2026-11-18",
    summary:
      "Two floors of glass open onto an infinity pool, with the whole coastline laid out below.",
    features: ["Infinity pool", "Wine room", "Home office with a view", "Smart lighting throughout"],
    photos: [
      photo(hillsideGlass, "A modern two-storey home with walls of glass and a long pool"),
      rooms.livingGrey,
      rooms.stairsGlass,
      rooms.bedroomCalm,
    ],
    agent: "tom",
  },
  {
    id: "harbor-crest",
    title: "Courtyard modern near the bay",
    street: "1514 Harbor Crest Way",
    area: "point-loma",
    type: "house",
    price: 2_650_000,
    beds: 4,
    baths: 3,
    sqft: 2840,
    built: 2016,
    listed: "2026-11-27",
    summary:
      "Built around a private courtyard and pool, a short walk from the marinas and Liberty Station.",
    features: ["Private courtyard pool", "Indoor-outdoor living", "Solar panels", "Walk to the bay"],
    photos: [
      photo(courtyardModern, "A modern home with white render and timber, set behind a lawn and pool"),
      rooms.livingMinimal,
      rooms.kitchenModern,
      rooms.bedroomWhite,
    ],
    agent: "andre",
  },
  {
    id: "seawall-lane",
    title: "Classic colonial with a pool",
    street: "906 Seawall Lane",
    area: "point-loma",
    type: "house",
    price: 3_100_000,
    beds: 5,
    baths: 4,
    sqft: 3600,
    built: 1998,
    listed: "2026-10-30",
    badge: "Price drop",
    summary:
      "A white two-storey colonial with deep porches, palm trees and a pool big enough for laps.",
    features: ["Lap pool", "Two porches", "Guest suite over the garage", "Mature palms"],
    photos: [
      photo(whiteColonial, "A white colonial house with balconies, palm trees and a pool"),
      rooms.livingBlue,
      rooms.diningBay,
      rooms.bedroomCalm,
    ],
    agent: "claire",
  },
  {
    id: "palmera-court",
    title: "Craftsman under the palms",
    street: "3318 Palmera Court",
    area: "point-loma",
    type: "house",
    price: 1_795_000,
    beds: 3,
    baths: 2,
    sqft: 1980,
    built: 1948,
    listed: "2026-11-09",
    summary:
      "A shingled craftsman with a stone chimney, a big lawn and original built-ins, lovingly kept.",
    features: ["Original built-ins", "Stone fireplace", "Large lawn", "Detached studio"],
    photos: [
      photo(craftsmanPalms, "A grey shingled craftsman house with a stone chimney and palm trees"),
      rooms.readingChair,
      rooms.diningBay,
      rooms.livingSunroom,
    ],
    agent: "andre",
  },
  {
    id: "willowmere-lane",
    title: "Farmhouse with a wraparound porch",
    street: "540 Willowmere Lane",
    area: "encinitas",
    type: "house",
    price: 2_350_000,
    beds: 4,
    baths: 3,
    sqft: 2760,
    built: 2004,
    listed: "2026-11-22",
    summary:
      "A white farmhouse on a wide lot, with a porch on three sides and room for chickens out back.",
    features: ["Wraparound porch", "Half-acre lot", "Vegetable garden", "Close to the beach"],
    photos: [
      photo(farmhousePorch, "A white farmhouse with a wraparound porch and a green lawn"),
      rooms.livingSunroom,
      rooms.kitchenWhite,
      rooms.bedroomWhite,
    ],
    agent: "tom",
  },
  {
    id: "larkspur-row",
    title: "1920s bungalow, fully restored",
    street: "4127 Larkspur Row",
    area: "north-park",
    type: "house",
    price: 1_149_000,
    beds: 2,
    baths: 1,
    sqft: 1120,
    built: 1924,
    listed: "2026-11-02",
    badge: "Under offer",
    summary:
      "A cottage-sized bungalow with its front porch, wood floors and window seats all restored.",
    features: ["Restored wood floors", "Front porch", "New roof and wiring", "Walk to 30th Street"],
    photos: [
      photo(bungalow, "A small white bungalow with a front porch and autumn trees"),
      rooms.readingChair,
      rooms.kitchenModern,
      rooms.livingBlue,
    ],
    agent: "andre",
  },
  {
    id: "live-oak-court",
    title: "Modern home under an old oak",
    street: "77 Live Oak Court",
    area: "encinitas",
    type: "house",
    price: 2_980_000,
    beds: 4,
    baths: 4,
    sqft: 3350,
    built: 2020,
    listed: "2026-12-01",
    badge: "New",
    summary:
      "Timber, glass and a hundred-year-old oak shading the garden, in a quiet cul-de-sac.",
    features: ["Heritage oak tree", "Outdoor kitchen", "EV charging", "Cul-de-sac"],
    photos: [
      photo(oakModern, "A modern timber and glass home under a large oak tree"),
      rooms.livingDog,
      rooms.kitchenWhite,
      rooms.bedroomCalm,
    ],
    agent: "claire",
  },
  {
    id: "cedar-bluff",
    title: "Cedar and glass new build",
    street: "1880 Cedar Bluff Lane",
    area: "encinitas",
    type: "house",
    price: 2_695_000,
    beds: 4,
    baths: 3,
    sqft: 2900,
    built: 2025,
    listed: "2026-11-14",
    summary:
      "Brand new and never lived in: cedar cladding, polished concrete and a roof deck with ocean glimpses.",
    features: ["Roof deck", "Polished concrete floors", "Never lived in", "10-year warranty"],
    photos: [
      photo(cedarGlass, "A new home with cedar cladding, black frames and a gravel garden"),
      rooms.livingGrey,
      rooms.stairsGlass,
      rooms.bedroomWhite,
    ],
    agent: "tom",
  },
  {
    id: "marigold-place",
    title: "White stucco townhouse",
    street: "2611 Marigold Place",
    area: "north-park",
    type: "townhouse",
    price: 1_295_000,
    beds: 3,
    baths: 3,
    sqft: 1850,
    built: 2018,
    hoa: 310,
    listed: "2026-11-25",
    summary:
      "Three floors of light, a private rooftop and a two-car garage, steps from the North Park shops.",
    features: ["Private rooftop", "Two-car garage", "Low HOA", "Walk score 92"],
    photos: [
      photo(stuccoTownhouse, "A white stucco townhouse with cubic forms against a blue sky"),
      rooms.livingMinimal,
      rooms.kitchenModern,
      rooms.bedroomCalm,
    ],
    agent: "claire",
  },
  {
    id: "park-terrace",
    title: "Bright condo with a balcony",
    street: "3940 Park Terrace, Unit 6",
    area: "north-park",
    type: "condo",
    price: 689_000,
    beds: 2,
    baths: 2,
    sqft: 1050,
    built: 2009,
    hoa: 420,
    listed: "2026-12-06",
    badge: "New",
    summary:
      "A top-floor corner unit full of plants and light, with a balcony over a quiet street.",
    features: ["Top-floor corner unit", "Balcony", "In-unit laundry", "Gated parking"],
    photos: [
      photo(balconyCondo, "A sunny condo living room full of plants, with a sofa by the window"),
      rooms.kitchenModern,
      rooms.bedroomWhite,
    ],
    agent: "andre",
  },
  {
    id: "foundry-lofts",
    title: "Loft-style condo by the park",
    street: "455 Foundry Lofts, Unit 2B",
    area: "north-park",
    type: "condo",
    price: 559_000,
    beds: 1,
    baths: 1,
    sqft: 780,
    built: 2014,
    hoa: 365,
    listed: "2026-11-11",
    summary:
      "High ceilings, big windows and a short walk to Balboa Park: an easy first home.",
    features: ["High ceilings", "Bike storage", "Pet-friendly building", "Near Balboa Park"],
    photos: [
      photo(loftCondo, "A loft-style condo with a sofa, an open kitchen and large windows"),
      rooms.readingChair,
      rooms.bedroomCalm,
    ],
    agent: "andre",
  },
];

export const testimonials = [
  {
    quote:
      "Claire found us a house that wasn't even on the market yet, and talked us out of two that were wrong for us. We've never been happier.",
    name: "The Nguyen family",
    detail: "Bought in Encinitas",
  },
  {
    quote:
      "Tom priced our home on day one and it sold in nine days, over asking. He made a stressful month feel calm.",
    name: "Rachel & Ben K.",
    detail: "Sold in Point Loma",
  },
  {
    quote:
      "As first-time buyers we had a hundred questions. Andre answered every one, usually within the hour.",
    name: "Jordan M.",
    detail: "Bought in North Park",
  },
] as const;

/** Options for the viewing form. */
export const VIEWING_TIMES = ["Morning", "Afternoon", "Evening"] as const;

/** Picked in the form when someone wants to talk before choosing a home. */
export const ANY_HOME = "any";

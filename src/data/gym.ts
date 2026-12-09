import type { StaticImageData } from "next/image";
import classCore from "@/assets/gym/class-core.jpg";
import classHiit from "@/assets/gym/class-hiit.jpg";
import classMobility from "@/assets/gym/class-mobility.jpg";
import classStrength from "@/assets/gym/class-strength.jpg";
import coachDre from "@/assets/gym/coach-dre.jpg";
import coachLeo from "@/assets/gym/coach-leo.jpg";
import coachMaya from "@/assets/gym/coach-maya.jpg";
import type { DayKey, Service } from "@/data/site";

/**
 * Everything about VOLT, the fictional gym in the portfolio. The gym's
 * components only lay this out, so re-branding it means editing this file.
 */

const weekday = [{ open: "05:00", close: "23:00" }] as const;

const hours: Record<DayKey, readonly Service[]> = {
  mon: weekday,
  tue: weekday,
  wed: weekday,
  thu: weekday,
  fri: weekday,
  sat: [{ open: "07:00", close: "20:00" }],
  sun: [{ open: "08:00", close: "18:00" }],
};

export const gym = {
  name: "VOLT",
  fullName: "VOLT Strength Club",
  tagline: "Strength & conditioning",
  description:
    "VOLT is a strength and conditioning gym in Austin, Texas: coached classes, personal training and an open gym from 5am. Claim a free week online.",
  timeZone: "America/Chicago",
  founded: 2021,
  address: {
    street: "210 Foundry Lane",
    city: "Austin",
    region: "TX",
    postalCode: "78702",
    country: "US",
  },
  phone: "(512) 555-0186",
  email: "hello@voltstrength.example",
  hours,
} as const;

export const gymNav = [
  { href: "#classes", label: "Classes" },
  { href: "#timetable", label: "Timetable" },
  { href: "#coaches", label: "Coaches" },
  { href: "#pricing", label: "Pricing" },
  { href: "#visit", label: "Visit" },
] as const;

export type ClassType = "strength" | "hiit" | "core" | "mobility";

export type GymClass = {
  name: string;
  minutes: number;
  /** 1 (gentle) to 5 (all-out). */
  intensity: 1 | 2 | 3 | 4 | 5;
  description: string;
  image: StaticImageData;
  alt: string;
};

export const classTypes: Record<ClassType, GymClass> = {
  strength: {
    name: "Strength",
    minutes: 60,
    intensity: 4,
    description:
      "Barbell lifts with a coach watching every rep. Squat, press and deadlift, with the technique to keep doing them for decades.",
    image: classStrength,
    alt: "Close-up of a lifter gripping a loaded barbell before a deadlift",
  },
  hiit: {
    name: "HIIT",
    minutes: 45,
    intensity: 5,
    description:
      "Short, sharp intervals on ropes, bikes and sleds. You'll leave soaked, smiling and done in 45 minutes.",
    image: classHiit,
    alt: "A man slamming battle ropes in a covered training space",
  },
  core: {
    name: "Core",
    minutes: 45,
    intensity: 3,
    description:
      "Carries, holds and rings work for a middle that's strong and useful, not just visible. Everything else gets easier.",
    image: classCore,
    alt: "A woman doing sit-ups on a mat beside gymnastic rings",
  },
  mobility: {
    name: "Mobility",
    minutes: 50,
    intensity: 2,
    description:
      "Stretching, breathing and slow, controlled movement to undo a day at the desk and keep you training without pain.",
    image: classMobility,
    alt: "A woman holding a deep lunge stretch against a sunset sky",
  },
};

export const CLASS_ORDER = Object.keys(classTypes) as ClassType[];

export type CoachId = "maya" | "dre" | "leo";

export const coaches: Record<
  CoachId,
  { name: string; role: string; specialties: readonly string[]; quote: string; image: StaticImageData; alt: string }
> = {
  maya: {
    name: "Maya Torres",
    role: "Head coach",
    specialties: ["Powerlifting", "Technique", "First-time lifters"],
    quote: "Strong isn't a look. It's what you can do on a Tuesday when life gets heavy.",
    image: coachMaya,
    alt: "Black-and-white portrait of coach Maya Torres in the gym",
  },
  dre: {
    name: "Dre Coleman",
    role: "Strength & muscle",
    specialties: ["Muscle building", "Body recomposition", "Nutrition basics"],
    quote: "Show up, track it, add a little. That's the whole secret.",
    image: coachDre,
    alt: "Coach Dre Coleman in headphones beside a rack of dumbbells",
  },
  leo: {
    name: "Leo Reyes",
    role: "Conditioning",
    specialties: ["HIIT", "Kettlebells", "Mobility"],
    quote: "Fitness should make the rest of your life easier, not take it over.",
    image: coachLeo,
    alt: "Coach Leo Reyes lifting a pair of kettlebells",
  },
};

export type Session = {
  id: string;
  day: DayKey;
  /** 24h "HH:MM", gym time. */
  start: string;
  type: ClassType;
  coach: CoachId;
  capacity: number;
  /** Places already taken by other members. */
  taken: number;
};

const session = (
  day: DayKey,
  start: string,
  type: ClassType,
  coach: CoachId,
  capacity: number,
  taken: number,
): Session => ({ id: `${day}-${start}`, day, start, type, coach, capacity, taken });

/** The weekly class timetable. */
export const timetable: readonly Session[] = [
  session("mon", "06:00", "strength", "maya", 14, 12),
  session("mon", "07:15", "hiit", "leo", 18, 18),
  session("mon", "12:15", "core", "leo", 16, 7),
  session("mon", "17:30", "strength", "dre", 14, 13),
  session("mon", "18:45", "hiit", "leo", 18, 10),
  session("mon", "19:45", "mobility", "maya", 20, 8),

  session("tue", "06:00", "hiit", "leo", 18, 15),
  session("tue", "07:15", "strength", "dre", 14, 9),
  session("tue", "12:15", "mobility", "leo", 20, 5),
  session("tue", "17:30", "core", "maya", 16, 14),
  session("tue", "18:45", "strength", "maya", 14, 14),

  session("wed", "06:00", "strength", "maya", 14, 11),
  session("wed", "07:15", "core", "leo", 16, 9),
  session("wed", "12:15", "hiit", "leo", 18, 12),
  session("wed", "17:30", "strength", "dre", 14, 10),
  session("wed", "18:45", "hiit", "leo", 18, 17),
  session("wed", "19:45", "mobility", "maya", 20, 6),

  session("thu", "06:00", "hiit", "leo", 18, 16),
  session("thu", "07:15", "strength", "dre", 14, 8),
  session("thu", "12:15", "core", "maya", 16, 6),
  session("thu", "17:30", "mobility", "leo", 20, 11),
  session("thu", "18:45", "strength", "maya", 14, 12),

  session("fri", "06:00", "strength", "maya", 14, 10),
  session("fri", "07:15", "hiit", "leo", 18, 14),
  session("fri", "12:15", "strength", "dre", 14, 5),
  session("fri", "17:30", "hiit", "leo", 18, 9),

  session("sat", "08:00", "strength", "maya", 14, 14),
  session("sat", "09:15", "hiit", "leo", 18, 16),
  session("sat", "10:30", "mobility", "leo", 20, 12),

  session("sun", "09:00", "mobility", "maya", 20, 9),
  session("sun", "10:15", "core", "leo", 16, 7),
];

export type PlanId = "open" | "unlimited" | "coached";

export type Plan = {
  id: PlanId;
  name: string;
  /** US dollars a month on monthly billing. */
  monthly: number;
  blurb: string;
  includes: readonly string[];
  featured?: boolean;
};

export const plans: readonly Plan[] = [
  {
    id: "open",
    name: "Open gym",
    monthly: 49,
    blurb: "For people who know their way around a rack.",
    includes: ["Gym floor 5am to 11pm", "Lockers and showers", "Workouts in the VOLT app"],
  },
  {
    id: "unlimited",
    name: "Unlimited",
    monthly: 89,
    blurb: "Every class, every week. Most members start here.",
    includes: [
      "Everything in Open gym",
      `All ${timetable.length} coached classes a week`,
      "Book up to 7 days ahead",
      "Monthly progress check-in",
    ],
    featured: true,
  },
  {
    id: "coached",
    name: "Coached",
    monthly: 219,
    blurb: "One-on-one coaching with a plan built around you.",
    includes: [
      "Everything in Unlimited",
      "4 personal training sessions a month",
      "Your own program, updated weekly",
      "Nutrition check-ins",
    ],
  },
];

export const testimonials = [
  {
    quote:
      "I'd never touched a barbell. Six months later I deadlifted my bodyweight, and Maya made every session feel doable.",
    name: "Priya S.",
    detail: "Member since 2024",
  },
  {
    quote: "The 6am HIIT crew is the reason I get out of bed. Best hour of my day, every day.",
    name: "Marcus T.",
    detail: "Unlimited member",
  },
  {
    quote:
      "After knee surgery, Leo rebuilt my squat from scratch. No pain, and I'm stronger than before.",
    name: "Jenna R.",
    detail: "Coached member",
  },
] as const;

export const marqueeWords = [
  "Strength",
  "Conditioning",
  "HIIT",
  "Mobility",
  "Personal training",
  "Open 5am",
] as const;

/** Options for the free-week form. */
export const TRIAL_GOALS = [
  "Get stronger",
  "Lose fat",
  "Build muscle",
  "Train for a sport",
  "Move without pain",
] as const;

export const TRIAL_STARTS = ["This week", "Next week", "Not sure yet"] as const;

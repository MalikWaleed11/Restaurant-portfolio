import { classTypes, plans, timetable, TRIAL_GOALS, type ClassType, type Plan } from "@/data/gym";

/*
 * The gym's "Find your plan" quiz. Pure, so the same answers always get the
 * same recommendation, and the tests can cover every path.
 */

export type Goal = (typeof TRIAL_GOALS)[number];

/** The result's "Claim your free week" sends the goal to the free-week form. */
export const GOAL_EVENT = "volt:goal";

export const FREQUENCIES = [
  { id: "light", label: "1–2 days a week", days: 2 },
  { id: "regular", label: "3–4 days a week", days: 4 },
  { id: "most", label: "5 or more days", days: 5 },
] as const;
export type Frequency = (typeof FREQUENCIES)[number]["id"];

export const STYLES = [
  { id: "solo", label: "On my own", hint: "I know my way around a gym" },
  { id: "group", label: "In a class", hint: "A coach leads, the group keeps me going" },
  { id: "personal", label: "One-on-one", hint: "A coach and a plan made for me" },
] as const;
export type Style = (typeof STYLES)[number]["id"];

export const EXPERIENCE = [
  { id: "new", label: "New to it", hint: "Or coming back after a long break" },
  { id: "some", label: "Some", hint: "I've trained before, on and off" },
  { id: "lots", label: "Years of it", hint: "I train most weeks" },
] as const;
export type Experience = (typeof EXPERIENCE)[number]["id"];

export type Answers = { goal: Goal; frequency: Frequency; style: Style; experience: Experience };

/** The classes that suit each goal, best first. */
export const CLASSES_FOR_GOAL: Record<Goal, readonly ClassType[]> = {
  "Get stronger": ["strength", "core"],
  "Lose fat": ["hiit", "strength"],
  "Build muscle": ["strength", "core"],
  "Train for a sport": ["hiit", "strength", "mobility"],
  "Move without pain": ["mobility", "core"],
};

export type Recommendation = {
  plan: Plan;
  reasons: string[];
  classes: { type: ClassType; name: string; perWeek: number }[];
  /** What each session works out at, training as often as they said. */
  perSession: number;
};

const WEEKS_PER_MONTH = 52 / 12;

export function recommendPlan(answers: Answers): Recommendation {
  const days = FREQUENCIES.find((f) => f.id === answers.frequency)?.days ?? 2;
  const reasons: string[] = [];
  let id: Plan["id"];

  if (answers.style === "personal") {
    id = "coached";
    reasons.push("You'll work one-on-one with a coach, on a program that changes as you do.");
  } else if (answers.style === "solo" && answers.experience !== "new") {
    id = "open";
    reasons.push("You know what you're doing, so the gym floor from 5am to 11pm is all you need.");
  } else if (answers.style === "solo") {
    id = "unlimited";
    reasons.push("New to lifting? Coached classes teach you the lifts safely, and the gym floor is yours too.");
  } else {
    id = "unlimited";
    reasons.push("Every class is coached, and the group keeps you turning up.");
  }

  if (answers.goal === "Move without pain") {
    reasons.push(
      id === "open"
        ? "Add a Mobility class now and then: they're built for exactly this."
        : "Your coach will start gently and build around anything that hurts.",
    );
  } else if (answers.goal === "Train for a sport") {
    reasons.push("Speed, power and mobility work cover what most sports ask of you.");
  } else if (answers.goal === "Lose fat") {
    reasons.push("Mixing intervals with lifting burns fat and keeps the muscle you have.");
  } else {
    reasons.push("Heavy compound lifts, done often, are the surest way to get stronger and bigger.");
  }

  const plan = plans.find((p) => p.id === id) ?? plans[0];
  const perSession = Math.round(plan.monthly / (days * WEEKS_PER_MONTH));
  if (id === "unlimited") {
    const often = days === 5 ? "5 or more" : `about ${days}`;
    reasons.push(`Training ${often} days a week, that's around $${perSession} a session.`);
  }

  const classes = CLASSES_FOR_GOAL[answers.goal].map((type) => ({
    type,
    name: classTypes[type].name,
    perWeek: timetable.filter((s) => s.type === type).length,
  }));

  return { plan, reasons, classes, perSession };
}

import type { ClassType, Session } from "@/data/gym";
import type { DayKey } from "@/data/site";
import { fromMinutes, toMinutes } from "@/lib/hours";

/** Gym weeks read Monday to Sunday. */
export const WEEK: readonly DayKey[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export type ClassFilter = ClassType | "all";

/** The classes on one day, earliest first, optionally of one type. */
export function sessionsOn<T extends Session>(
  sessions: readonly T[],
  day: DayKey,
  filter: ClassFilter = "all",
): T[] {
  return sessions
    .filter((s) => s.day === day && (filter === "all" || s.type === filter))
    .sort((a, b) => toMinutes(a.start) - toMinutes(b.start));
}

/** Places still free, counting the visitor's own booking if they have one. */
export function spotsLeft(session: Session, booked: ReadonlySet<string>): number {
  const mine = booked.has(session.id) ? 1 : 0;
  return Math.max(0, session.capacity - session.taken - mine);
}

/** A class can be booked if there's room and the visitor isn't already in it. */
export function canBook(session: Session, booked: ReadonlySet<string>): boolean {
  return !booked.has(session.id) && spotsLeft(session, booked) > 0;
}

/** Adds or removes a booking, refusing a full class. Returns a new set. */
export function toggleBooking(session: Session, booked: ReadonlySet<string>): Set<string> {
  const next = new Set(booked);
  if (next.has(session.id)) next.delete(session.id);
  else if (canBook(session, booked)) next.add(session.id);
  return next;
}

/** When a class finishes, as 24h "HH:MM". */
export function endTime(start: string, minutes: number): string {
  return fromMinutes(toMinutes(start) + minutes);
}

/** "3 spots left", "1 spot left" or "Full". */
export function describeSpots(left: number): string {
  if (left === 0) return "Full";
  return `${left} ${left === 1 ? "spot" : "spots"} left`;
}

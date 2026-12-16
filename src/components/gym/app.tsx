"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { GymHeading } from "@/components/gym/ui";
import {
  ArrowRightIcon,
  BoltIcon,
  CalendarIcon,
  ChartIcon,
  ChatIcon,
  CheckIcon,
  PauseIcon,
  PlayIcon,
} from "@/components/icons";
import { classTypes, coaches, timetable } from "@/data/gym";
import { formatTime } from "@/lib/hours";
import { onceNear } from "@/lib/once-near";
import { describeSpots, sessionsOn } from "@/lib/timetable";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

const features = [
  {
    id: "book",
    label: "Book",
    icon: CalendarIcon,
    title: "Book in two taps",
    text: "See every class, how many spots are left, and join the waitlist when one is full.",
  },
  {
    id: "track",
    label: "Track",
    icon: ChartIcon,
    title: "Watch yourself get stronger",
    text: "Every session and personal record, logged. Your weekly goal fills up as you train.",
  },
  {
    id: "coach",
    label: "Coach",
    icon: ChatIcon,
    title: "Your coach, on call",
    text: "Message your coach, get your plan for the week and form notes after class.",
  },
] as const;

/** How long each screen shows during the tour, in seconds. */
const TOUR_SECONDS = 6;

/**
 * The VOLT member app, shown on a phone. The tabs switch its screen, and
 * while the section is on screen they take a slow tour on their own: it
 * pauses on hover or focus, and stops for good once a visitor picks a tab
 * or presses pause. Visitors who prefer less motion get no tour at all.
 */
export function GymApp() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [inView, setInView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // The tour's controls appear once the section is within a screen of view,
  // not while the page is still opening.
  const [near, setNear] = useState(false);
  useEffect(() => onceNear(sectionRef.current!, () => setNear(true)), []);
  const reduced = usePrefersReducedMotion(near);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const touring = playing && !reduced;
  const running = touring && inView && !hovered && !focused;

  function choose(index: number) {
    setActive(index);
    setPlaying(false);
  }

  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const n = features.length;
    const next = {
      ArrowDown: (active + 1) % n,
      ArrowRight: (active + 1) % n,
      ArrowUp: (active - 1 + n) % n,
      ArrowLeft: (active - 1 + n) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    choose(next);
    tabRefs.current[next]?.focus();
  }

  const feature = features[active];

  return (
    <section
      ref={sectionRef}
      id="app"
      aria-labelledby="app-title"
      className="relative overflow-clip py-24 lg:py-36"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 lg:grid-cols-2 lg:gap-20 lg:px-10">
        <div>
          <GymHeading
            id="app-title"
            eyebrow="The VOLT app"
            title={
              <>
                Your gym, in your <span className="text-volt">pocket.</span>
              </>
            }
          >
            Book classes, track every lift and message your coach. Free for
            every member.
          </GymHeading>

          <div
            className="reveal mt-10"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
          >
            <div className="flex items-center gap-3">
              <div
                role="tablist"
                aria-label="What the app does"
                onFocus={() => setFocused(true)}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
                }}
                className="grid flex-1 grid-cols-3 gap-1 rounded-2xl border border-line bg-coal p-1 lg:grid-cols-1 lg:gap-0 lg:rounded-none lg:border-0 lg:border-l lg:bg-transparent lg:p-0"
              >
                {features.map((f, i) => {
                  const selected = i === active;
                  return (
                    <button
                      key={f.id}
                      ref={(el) => {
                        tabRefs.current[i] = el;
                      }}
                      id={`app-tab-${f.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls="app-screen"
                      tabIndex={selected ? 0 : -1}
                      onClick={() => choose(i)}
                      onKeyDown={onTabKeyDown}
                      className={`relative min-h-11 overflow-hidden rounded-xl px-3 py-2.5 text-center font-display text-lg uppercase transition-colors duration-300 lg:-ml-px lg:overflow-visible lg:rounded-none lg:border-l-2 lg:py-5 lg:pl-7 lg:text-left ${
                        selected
                          ? `bg-volt text-ink lg:bg-transparent lg:text-cream ${touring ? "lg:border-volt/25" : "lg:border-volt"}`
                          : "text-stone hover:text-cream lg:border-transparent"
                      }`}
                    >
                      <span className="lg:hidden">{f.label}</span>
                      <span className="hidden text-2xl lg:block">{f.title}</span>
                      <span
                        className={`hidden font-sans text-base leading-relaxed normal-case transition-colors lg:block ${
                          selected ? "text-stone" : "text-stone/60"
                        }`}
                      >
                        {f.text}
                      </span>
                      {selected && touring && (
                        <span
                          key={active}
                          aria-hidden="true"
                          onAnimationEnd={() => setActive((a) => (a + 1) % features.length)}
                          className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-tour bg-ink/40 lg:inset-x-auto lg:top-0 lg:-left-0.5 lg:h-full lg:w-0.5 lg:origin-top lg:bg-volt lg:[animation-name:grow]"
                          style={{
                            animationDuration: `${TOUR_SECONDS}s`,
                            animationTimingFunction: "linear",
                            animationPlayState: running ? "running" : "paused",
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pause the tour" : "Play the tour"}
                  className="grid size-11 shrink-0 place-items-center rounded-full border border-line text-stone transition-colors hover:border-volt hover:text-volt lg:hidden"
                >
                  {playing ? <PauseIcon /> : <PlayIcon />}
                </button>
              )}
            </div>
            <p key={feature.id} className="mt-5 text-pretty text-stone motion-safe:animate-tick lg:hidden">
              {feature.text}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 lg:mt-10">
              <a href="#trial" className="btn btn-primary group uppercase">
                Claim a free week
                <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
              </a>
              {!reduced && (
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="hidden items-center gap-2 text-sm text-stone transition-colors hover:text-volt lg:inline-flex"
                >
                  {playing ? <PauseIcon /> : <PlayIcon />}
                  {playing ? "Pause the tour" : "Play the tour"}
                </button>
              )}
            </div>
          </div>
        </div>

        <Phone active={active} />
      </div>
    </section>
  );
}

function Phone({ active }: { active: number }) {
  const feature = features[active];
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Rings and a glow behind the phone. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
        <span className="absolute size-[30rem] rounded-full bg-volt/10 blur-3xl" />
        {[22, 32, 42].map((rem) => (
          <span
            key={rem}
            className="absolute rounded-full border border-line"
            style={{ width: `${rem}rem`, height: `${rem}rem` }}
          />
        ))}
      </div>

      <div className="relative mx-auto w-full max-w-[18.5rem] sm:max-w-[19rem]">
        {/* Side buttons */}
        <span aria-hidden="true" className="absolute top-28 -left-[3px] h-14 w-[3px] rounded-l bg-ash" />
        <span aria-hidden="true" className="absolute top-44 -left-[3px] h-14 w-[3px] rounded-l bg-ash" />
        <span aria-hidden="true" className="absolute top-36 -right-[3px] h-20 w-[3px] rounded-r bg-ash" />

        <div className="relative aspect-[9/19] rounded-[3rem] border border-cream/15 bg-black p-2.5 shadow-[0_50px_120px_-40px_rgb(198_244_50/0.45)]">
          <div className="relative flex h-full flex-col overflow-hidden rounded-[2.5rem] bg-ink">
            <div aria-hidden="true" className="absolute top-2.5 left-1/2 z-20 h-6 w-24 -translate-x-1/2 rounded-full bg-black" />
            <div aria-hidden="true" className="flex items-center justify-between px-7 pt-3.5 text-[0.7rem] font-semibold">
              <span>6:02</span>
              <span className="flex items-center gap-1">
                <span className="flex items-end gap-px">
                  {[4, 6, 8, 10].map((h) => (
                    <span key={h} className="w-[3px] rounded-sm bg-cream" style={{ height: h }} />
                  ))}
                </span>
                <span className="ml-1 h-2.5 w-5 rounded-[3px] border border-cream/60 p-px">
                  <span className="block h-full w-3/4 rounded-[1px] bg-volt" />
                </span>
              </span>
            </div>

            <div className="flex items-center justify-between px-5 pt-5">
              <span aria-hidden="true" className="grid size-7 -skew-x-12 place-items-center rounded-md bg-volt text-sm text-ink">
                <BoltIcon className="skew-x-12" strokeWidth={2.4} />
              </span>
              <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-ash text-xs font-semibold">
                JR
              </span>
            </div>

            <div
              id="app-screen"
              role="tabpanel"
              aria-labelledby={`app-tab-${feature.id}`}
              key={feature.id}
              className="min-h-0 flex-1 overflow-hidden px-5 pt-4"
            >
              {feature.id === "book" && <BookScreen />}
              {feature.id === "track" && <TrackScreen />}
              {feature.id === "coach" && <CoachScreen />}
            </div>

            <nav aria-hidden="true" className="flex justify-around border-t border-line bg-coal/90 px-4 pt-2.5 pb-5">
              {features.map((f) => {
                const Icon = f.icon;
                const on = f.id === feature.id;
                return (
                  <span
                    key={f.id}
                    className={`flex flex-col items-center gap-1 text-[0.65rem] font-semibold transition-colors ${on ? "text-volt" : "text-stone"}`}
                  >
                    <Icon className="text-lg" />
                    {f.label}
                  </span>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Notifications that float beside the phone on big screens. */}
        <div aria-hidden="true" data-speed="-30" className="absolute top-20 -left-40 hidden xl:block">
          <Toast icon={<CheckIcon />} title="Spot booked" text="Strength · 6 AM" />
        </div>
        <div aria-hidden="true" data-speed="40" className="absolute bottom-36 -right-36 hidden xl:block">
          <Toast icon={<BoltIcon strokeWidth={2.2} />} title="New PR!" text="Deadlift · 315 lb" />
        </div>
      </div>
    </div>
  );
}

function Toast({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-coal/90 py-3 pr-5 pl-3 shadow-2xl shadow-black/60 backdrop-blur-md">
      <span className="grid size-9 place-items-center rounded-xl bg-volt text-ink">{icon}</span>
      <span>
        <span className="block text-sm font-semibold">{title}</span>
        <span className="block text-xs text-stone">{text}</span>
      </span>
    </div>
  );
}

/** Staggered entrance for the pieces of a screen. */
const rise = (i: number): CSSProperties => ({ animationDelay: `${i * 90}ms` });

/** Monday's first classes, with the member booked into the 6 AM. */
const monday = sessionsOn(timetable, "mon").slice(0, 4);
const bookedId = monday[0]?.id;

function BookScreen() {
  return (
    <div>
      <p className="text-xs text-stone motion-safe:animate-rise" style={rise(0)}>
        Monday
      </p>
      <h3 className="font-display text-3xl uppercase motion-safe:animate-rise" style={rise(1)}>
        Classes
      </h3>
      <div aria-hidden="true" className="mt-3 grid grid-cols-7 gap-1 text-center text-[0.65rem] font-semibold motion-safe:animate-rise" style={rise(2)}>
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className={`rounded-lg py-1.5 ${i === 0 ? "bg-volt text-ink" : "bg-coal text-stone"}`}>
            {d}
          </span>
        ))}
      </div>
      <ul className="mt-3 space-y-2">
        {monday.map((s, i) => {
          const left = s.capacity - s.taken;
          const mine = s.id === bookedId;
          return (
            <li
              key={s.id}
              className="rounded-2xl border border-line bg-coal p-3 motion-safe:animate-rise"
              style={rise(i + 3)}
            >
              <div className="flex items-center gap-2.5">
                <span className="w-11 shrink-0 font-display text-base leading-none uppercase">
                  {formatTime(s.start)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{classTypes[s.type].name}</span>
                  <span className="block truncate text-[0.7rem] text-stone">
                    with {coaches[s.coach].name.split(" ")[0]}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[0.65rem] font-bold ${
                    mine
                      ? "bg-volt text-ink"
                      : left === 0
                        ? "border border-line text-cream"
                        : "text-stone"
                  }`}
                >
                  {mine ? "You're in" : left === 0 ? "Waitlist" : describeSpots(left)}
                </span>
              </div>
              <span aria-hidden="true" className="mt-2.5 block h-1 overflow-hidden rounded-full bg-ash">
                <span
                  className="block h-full origin-left rounded-full bg-volt/70 motion-safe:animate-grow motion-safe:[animation-name:tour]"
                  style={{ width: `${(s.taken / s.capacity) * 100}%`, animationDelay: `${(i + 3) * 90 + 200}ms` }}
                />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const weeks = [2, 3, 3, 2, 4, 3, 4, 3];
const RING = 2 * Math.PI * 44;

function TrackScreen() {
  const goal = 4;
  const done = 3;
  return (
    <div>
      <p className="text-xs text-stone motion-safe:animate-rise" style={rise(0)}>
        This week
      </p>
      <h3 className="font-display text-3xl uppercase motion-safe:animate-rise" style={rise(1)}>
        Progress
      </h3>

      <div className="mt-3 flex items-center gap-4 motion-safe:animate-rise" style={rise(2)}>
        <svg viewBox="0 0 100 100" className="size-24 shrink-0 -rotate-90" aria-hidden="true">
          <circle cx="50" cy="50" r="44" fill="none" strokeWidth="9" className="stroke-ash" />
          <circle
            cx="50"
            cy="50"
            r="44"
            fill="none"
            strokeWidth="9"
            strokeLinecap="round"
            className="stroke-volt motion-safe:animate-ring"
            strokeDasharray={RING}
            strokeDashoffset={RING * (1 - done / goal)}
            style={{ "--ring-from": RING, animationDelay: "250ms" } as CSSProperties}
          />
        </svg>
        <p>
          <span className="block font-display text-4xl leading-none">
            <CountUp to={done} />/{goal}
          </span>
          <span className="mt-1 block text-xs text-stone">sessions toward this week&apos;s goal</span>
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Stat style={rise(3)} label="Workouts this month">
          <CountUp to={14} />
        </Stat>
        <Stat style={rise(4)} label="Deadlift best">
          <CountUp to={315} /> lb
        </Stat>
      </div>

      <div className="mt-2 rounded-2xl border border-line bg-coal p-3 motion-safe:animate-rise" style={rise(5)}>
        <p className="text-[0.7rem] text-stone">Sessions, last 8 weeks</p>
        <div aria-hidden="true" className="mt-2 flex h-14 items-end gap-1.5">
          {weeks.map((w, i) => (
            <span
              key={i}
              className={`flex-1 origin-bottom rounded-t-md motion-safe:animate-grow ${i === weeks.length - 1 ? "bg-volt" : "bg-volt/35"}`}
              style={{ height: `${(w / 4) * 100}%`, animationDelay: `${500 + i * 60}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, children, style }: { label: string; children: ReactNode; style: CSSProperties }) {
  return (
    <p className="rounded-2xl border border-line bg-coal p-3 motion-safe:animate-rise" style={style}>
      <span className="block font-display text-2xl leading-none">{children}</span>
      <span className="mt-1 block text-[0.7rem] text-stone">{label}</span>
    </p>
  );
}

function CoachScreen() {
  const maya = coaches.maya;
  return (
    <div>
      <div className="flex items-center gap-3 motion-safe:animate-rise" style={rise(0)}>
        <span className="relative size-10 shrink-0 overflow-hidden rounded-full">
          <Image src={maya.image} alt="" fill sizes="40px" className="object-cover" />
        </span>
        <span>
          <span className="block text-sm font-semibold">{maya.name}</span>
          <span className="flex items-center gap-1.5 text-[0.7rem] text-stone">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-volt" />
            {maya.role}, online
          </span>
        </span>
      </div>

      <div className="mt-4 space-y-2 text-[0.8rem] leading-snug">
        <Bubble from="coach" delay={250}>
          Strong squats on Tuesday. Add 5 lb to your working sets next week.
        </Bubble>
        <Bubble from="me" delay={900}>
          Will do. My hips felt tight at the bottom though.
        </Bubble>
        <Bubble from="coach" delay={1600}>
          Come to Mobility on Wednesday at 7:45 PM. I&apos;ve added it to your plan.
        </Bubble>
      </div>

      <div className="mt-3 rounded-2xl border border-line bg-coal p-3 motion-safe:animate-rise" style={{ animationDelay: "2100ms" }}>
        <p className="flex justify-between text-[0.7rem] text-stone">
          <span>Your plan</span>
          <span>Week 3 of 8</span>
        </p>
        <span aria-hidden="true" className="mt-2 block h-1.5 overflow-hidden rounded-full bg-ash">
          <span className="block h-full w-[37.5%] rounded-full bg-volt" />
        </span>
      </div>
    </div>
  );
}

function Bubble({ from, delay, children }: { from: "coach" | "me"; delay: number; children: ReactNode }) {
  const coach = from === "coach";
  return (
    <p
      className={`w-fit max-w-[85%] rounded-2xl px-3.5 py-2.5 motion-safe:animate-rise ${
        coach ? "rounded-bl-md bg-coal text-cream" : "ml-auto rounded-br-md bg-volt text-ink"
      }`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="sr-only">{coach ? "Coach: " : "You: "}</span>
      {children}
    </p>
  );
}

/** Counts up to a number when it appears, or just shows it for reduced motion. */
function CountUp({ to }: { to: number }) {
  const reduced = usePrefersReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduced) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 1000);
      setN(Math.round(to * (1 - (1 - p) ** 3)));
      if (p < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [to, reduced]);
  return <>{reduced ? to : n}</>;
}

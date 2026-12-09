"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ArrowRightIcon, CheckIcon, ChevronLeftIcon } from "@/components/icons";
import { GymHeading } from "@/components/gym/ui";
import { TRIAL_GOALS } from "@/data/gym";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { formatDollars } from "@/lib/pricing";
import {
  EXPERIENCE,
  FREQUENCIES,
  GOAL_EVENT,
  recommendPlan,
  STYLES,
  type Answers,
} from "@/lib/plan-finder";

type Option = { id: string; label: string; hint?: string };
type Question = { key: keyof Answers; title: string; options: readonly Option[] };

const questions: readonly Question[] = [
  { key: "goal", title: "What's your main goal?", options: TRIAL_GOALS.map((goal) => ({ id: goal, label: goal })) },
  { key: "frequency", title: "How often can you train?", options: FREQUENCIES },
  { key: "style", title: "How do you like to train?", options: STYLES },
  { key: "experience", title: "How much have you trained before?", options: EXPERIENCE },
];

const isComplete = (answers: Partial<Answers>): answers is Answers =>
  questions.every((q) => answers[q.key] !== undefined);

/**
 * Four questions, one at a time, then a plan with the reasons for it and the
 * classes to start with. Its button carries the goal into the free-week form.
 */
export function GymPlanFinder() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const cardRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const done = step >= questions.length && isComplete(answers);

  // After each answer, move focus to the new question (or the result), so
  // keyboard and screen reader users carry on from there.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  // Slide the next question in and fill the progress bar.
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to("[data-progress]", {
          scaleX: Math.min(step, questions.length) / questions.length,
          duration: 0.5,
          ease: "power3.out",
        });
        if (!moved.current) return;
        gsap.fromTo(
          "[data-quiz-item]",
          { opacity: 0, x: 36 },
          { opacity: 1, x: 0, duration: 0.45, stagger: 0.05, ease: "power3.out" },
        );
      });
      return () => mm.revert();
    },
    { dependencies: [step], scope: cardRef },
  );

  const choose = (key: keyof Answers, value: string) => {
    moved.current = true;
    setAnswers((current) => ({ ...current, [key]: value }));
    setStep((s) => s + 1);
  };
  const back = () => {
    moved.current = true;
    setStep((s) => Math.max(0, s - 1));
  };
  const restart = () => {
    moved.current = true;
    setAnswers({});
    setStep(0);
  };

  const question = questions[Math.min(step, questions.length - 1)];

  return (
    <section id="plan-finder" aria-labelledby="plan-finder-title" className="border-y border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:px-10">
        <GymHeading
          id="plan-finder-title"
          eyebrow="Plan finder"
          title={
            <>
              Not sure? <span className="text-volt">Take the quiz.</span>
            </>
          }
        >
          Four quick questions. We&apos;ll suggest a membership and the classes to start
          with, and you can try it all free for a week.
        </GymHeading>

        <div ref={cardRef} className="reveal rounded-[2rem] border border-line bg-ink p-6 sm:p-10">
          <div className="flex items-center justify-between gap-4 text-sm font-semibold tracking-wide text-stone uppercase">
            <span aria-live="polite">
              {done ? "Your plan" : `Question ${step + 1} of ${questions.length}`}
            </span>
            {step > 0 && !done && (
              <button type="button" onClick={back} className="inline-flex items-center gap-1 transition hover:text-cream">
                <ChevronLeftIcon /> Back
              </button>
            )}
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-cream/10" aria-hidden="true">
            <div
              data-progress
              style={{ transform: `scaleX(${Math.min(step, questions.length) / questions.length})` }}
              className="h-full origin-left rounded-full bg-volt"
            />
          </div>

          {done ? (
            <Result answers={answers} headingRef={headingRef} restart={restart} />
          ) : (
            <fieldset className="mt-8">
              <legend className="contents">
                <h3
                  ref={headingRef}
                  tabIndex={-1}
                  data-quiz-item
                  className="font-display text-4xl leading-none uppercase outline-none sm:text-5xl"
                >
                  {question.title}
                </h3>
              </legend>
              <ul className={`mt-8 grid gap-3 ${question.options.length > 3 ? "sm:grid-cols-2" : ""}`}>
                {question.options.map((option) => {
                  const picked = answers[question.key] === option.id;
                  return (
                    <li key={option.id} data-quiz-item>
                      <button
                        type="button"
                        aria-pressed={picked}
                        onClick={() => choose(question.key, option.id)}
                        className={`group flex w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition ${
                          picked
                            ? "border-volt bg-volt/10"
                            : "border-line bg-coal hover:border-volt/60 hover:bg-volt/5"
                        }`}
                      >
                        <span>
                          <span className="block text-lg font-bold">{option.label}</span>
                          {option.hint && <span className="mt-0.5 block text-sm text-stone">{option.hint}</span>}
                        </span>
                        <ArrowRightIcon className="shrink-0 text-volt opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          )}
        </div>
      </div>
    </section>
  );
}

function Result({
  answers,
  headingRef,
  restart,
}: {
  answers: Answers;
  headingRef: RefObject<HTMLHeadingElement | null>;
  restart: () => void;
}) {
  const { plan, reasons, classes } = recommendPlan(answers);
  const priceRef = useRef<HTMLSpanElement>(null);

  // The price counts up as the plan lands.
  useGSAP(() => {
    const el = priceRef.current;
    if (!el || !window.matchMedia(MOTION_OK).matches) return;
    const value = { n: 0 };
    gsap.to(value, {
      n: plan.monthly,
      duration: 0.9,
      ease: "power3.out",
      onUpdate: () => {
        el.textContent = formatDollars(Math.round(value.n));
      },
    });
  });

  return (
    <div className="mt-8">
      <p data-quiz-item className="eyebrow">
        We&apos;d suggest
      </p>
      <h3
        ref={headingRef}
        tabIndex={-1}
        data-quiz-item
        className="mt-3 font-display text-6xl leading-none uppercase outline-none sm:text-7xl"
      >
        {plan.name}
      </h3>
      <p data-quiz-item className="mt-3 flex items-baseline gap-2">
        <span ref={priceRef} className="font-display text-4xl text-volt tabular-nums">
          {formatDollars(plan.monthly)}
        </span>
        <span className="text-stone">/ month · cancel any time</span>
      </p>

      <ul className="mt-8 space-y-3">
        {reasons.map((reason) => (
          <li key={reason} data-quiz-item className="flex items-start gap-3 text-cream/90">
            <CheckIcon className="mt-1 shrink-0 text-volt" />
            {reason}
          </li>
        ))}
      </ul>

      <div data-quiz-item className="mt-8">
        <p className="text-sm font-semibold tracking-wide text-stone uppercase">Classes to start with</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {classes.map((c) => (
            <li key={c.type} className="rounded-full border border-volt/40 px-3.5 py-1.5 text-sm font-semibold">
              {c.name} <span className="text-stone">· {c.perWeek} a week</span>
            </li>
          ))}
        </ul>
      </div>

      <div data-quiz-item className="mt-10 flex flex-wrap items-center gap-3">
        <a
          href="#trial"
          onClick={() => window.dispatchEvent(new CustomEvent(GOAL_EVENT, { detail: answers.goal }))}
          className="btn btn-primary group"
        >
          Claim your free week
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </a>
        <a href="#pricing" className="btn btn-ghost">
          Compare plans
        </a>
        <button type="button" onClick={restart} className="px-3 py-2 text-sm font-semibold text-stone underline-offset-4 transition hover:text-cream hover:underline">
          Start over
        </button>
      </div>
    </div>
  );
}

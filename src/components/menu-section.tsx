"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import { BagIcon, CheckIcon, FlameIcon } from "@/components/icons";
import { DishControl } from "@/components/order/dish-control";
import { SectionHeading } from "@/components/ui";
import {
  DIETARY_LABELS,
  formatPrice,
  menu,
  type Dietary,
} from "@/data/menu";
import { Flip, gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { filterMenuItems } from "@/lib/menu-filter";

const dietaryOptions = Object.keys(DIETARY_LABELS) as Dietary[];

export function MenuSection() {
  const [activeId, setActiveId] = useState(menu[0].id);
  const [filters, setFilters] = useState<Dietary[]>([]);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const baseId = useId();

  // Animation bookkeeping: where the tab highlight was before a change, and
  // whether anything has changed yet (nothing animates on first load).
  const panelRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const pillState = useRef<Flip.FlipState | null>(null);
  const changed = useRef(false);

  const active = menu.find((c) => c.id === activeId) ?? menu[0];
  const items = filterMenuItems(active.items, filters);

  function selectTab(id: string) {
    if (id === activeId) return;
    if (pillRef.current) pillState.current = Flip.getState(pillRef.current);
    changed.current = true;
    setActiveId(id);
  }

  function updateFilters(update: (current: Dietary[]) => Dietary[]) {
    changed.current = true;
    setFilters(update);
  }

  function toggleFilter(tag: Dietary) {
    updateFilters((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag],
    );
  }

  // Slide the highlight to the new tab and bring the dishes in one by one.
  // Nothing is reverted between updates: reverting a finished Flip would put
  // the highlight back under the previous tab.
  useGSAP(
    () => {
      if (!changed.current) return;
      const from = pillState.current;
      pillState.current = null;
      if (!window.matchMedia(MOTION_OK).matches) return;
      if (from && pillRef.current) {
        Flip.from(from, {
          targets: pillRef.current,
          duration: 0.5,
          ease: "power3.inOut",
        });
      }
      // fromTo, not from, so a dish still fading in from the last change
      // ends fully visible.
      gsap.fromTo(
        "[data-menu-item]",
        { opacity: 0, y: 18 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.05,
          ease: "power2.out",
          overwrite: true,
          clearProps: "opacity,transform",
        },
      );
    },
    { dependencies: [activeId, filters], scope: panelRef },
  );

  // Arrow-key navigation between tabs, following the WAI-ARIA tabs pattern.
  function onTabKeyDown(e: KeyboardEvent<HTMLButtonElement>) {
    const index = menu.findIndex((c) => c.id === activeId);
    const next = {
      ArrowRight: (index + 1) % menu.length,
      ArrowLeft: (index - 1 + menu.length) % menu.length,
      Home: 0,
      End: menu.length - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    selectTab(menu[next].id);
    tabRefs.current[menu[next].id]?.focus();
  }

  return (
    <section id="menu" aria-labelledby="menu-title" className="py-24 lg:py-36">
      <div className="mx-auto max-w-5xl px-6 lg:px-10">
        <SectionHeading
          id="menu-title"
          eyebrow="The menu"
          title="Simple ingredients, honest fire"
          align="center"
        >
          Our menu follows the seasons and changes often. Everything is
          cooked to order, and most dishes can be adapted — just ask.
        </SectionHeading>

        <div className="reveal mt-14 flex flex-col items-center gap-6">
          {/* Two by two on phones, so every section shows with no sideways
              scrolling; one row from tablets up. */}
          <div
            role="tablist"
            aria-label="Menu sections"
            className="grid w-full max-w-md grid-cols-2 gap-1 rounded-[1.75rem] border border-line bg-coal p-1.5 sm:flex sm:w-auto sm:max-w-full sm:rounded-full"
          >
            {menu.map((category) => {
              const selected = category.id === activeId;
              const count = filterMenuItems(category.items, filters).length;
              return (
                <button
                  key={category.id}
                  ref={(el) => {
                    tabRefs.current[category.id] = el;
                  }}
                  role="tab"
                  type="button"
                  id={`${baseId}-tab-${category.id}`}
                  aria-selected={selected}
                  aria-controls={`${baseId}-panel`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => selectTab(category.id)}
                  onKeyDown={onTabKeyDown}
                  className={`relative isolate flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-500 sm:min-h-0 sm:shrink-0 ${
                    selected ? "text-ink" : "text-cream/70 hover:text-cream"
                  }`}
                >
                  {selected && (
                    <span
                      ref={pillRef}
                      data-flip-id="menu-pill"
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-full bg-ember"
                    />
                  )}
                  {category.title}
                  <span
                    className={`rounded-full px-1.5 text-xs tabular-nums ${
                      selected ? "bg-ink/15" : "bg-cream/10"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <fieldset className="flex flex-wrap items-center justify-center gap-2">
            <legend className="sr-only">Dietary filters</legend>
            <span aria-hidden="true" className="mr-1 text-sm text-stone">
              Show only:
            </span>
            {dietaryOptions.map((tag) => {
              const on = filters.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleFilter(tag)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition ${
                    on
                      ? "border-thyme bg-thyme/15 text-thyme"
                      : "border-line text-stone hover:border-cream/40 hover:text-cream"
                  }`}
                >
                  {on && <CheckIcon />}
                  {DIETARY_LABELS[tag].long}
                </button>
              );
            })}
          </fieldset>

          <p className="inline-flex items-center gap-2.5 rounded-full border border-ember/30 bg-ember/10 px-4 py-2 text-sm text-cream/90">
            <BagIcon className="shrink-0 text-base text-ember" />
            <span>
              Order for pickup: tap <span aria-hidden="true" className="font-semibold text-ember">+</span>
              <span className="sr-only">the add button</span> on any dish.
            </span>
          </p>
        </div>

        <div
          ref={panelRef}
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${active.id}`}
          className="mt-14"
        >
          {active.note && (
            <p className="mb-8 text-center font-display text-lg text-stone">
              {active.note}
            </p>
          )}

          {items.length > 0 ? (
            <ul key={`${active.id}-${filters.join()}`} className="grid gap-x-16 gap-y-10 md:grid-cols-2">
              {items.map((item) => (
                <li key={item.name} data-menu-item>
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-display text-xl">{item.name}</h3>
                    <span aria-hidden="true" className="flex-1 translate-y-[-4px] border-b border-dotted border-cream/25" />
                    <span className="font-display text-xl text-ember tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-stone">{item.description}</p>
                  <div className="mt-3 flex items-center justify-between gap-4">
                    {item.signature || item.dietary?.length ? (
                      <ul className="flex flex-wrap gap-1.5" aria-label="Dish notes">
                        {item.signature && (
                          <li className="inline-flex items-center gap-1 rounded-full bg-ember/15 px-2.5 py-0.5 text-xs font-medium text-ember">
                            <FlameIcon /> Signature
                          </li>
                        )}
                        {item.dietary?.map((tag) => (
                          <li
                            key={tag}
                            title={DIETARY_LABELS[tag].long}
                            className="rounded-full border border-thyme/40 px-2 py-0.5 text-xs font-medium text-thyme"
                          >
                            <span aria-hidden="true">{DIETARY_LABELS[tag].short}</span>
                            <span className="sr-only">{DIETARY_LABELS[tag].long}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span />
                    )}
                    <DishControl name={item.name} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-3xl border border-dashed border-line px-6 py-14 text-center">
              <p className="font-display text-2xl">Nothing matches just yet.</p>
              <p className="mt-2 text-stone">
                Our kitchen can adapt many dishes — try fewer filters or ask your server.
              </p>
              <button
                type="button"
                onClick={() => updateFilters(() => [])}
                className="btn btn-ghost mt-6"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        <p className="mt-16 text-center text-sm text-stone">
          V vegetarian · VG vegan · GF gluten-free. Please tell us about any
          allergies — our kitchen handles nuts, dairy and gluten.
        </p>
      </div>
    </section>
  );
}

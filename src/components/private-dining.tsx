import Image from "next/image";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { privateRooms } from "@/data/content";
import { site } from "@/data/site";

const enquiryHref = `mailto:${site.email}?subject=${encodeURIComponent("Private dining enquiry")}`;

export function PrivateDining() {
  return (
    <section
      id="private-dining"
      aria-labelledby="private-dining-title"
      className="bg-coal py-24 lg:py-36"
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            id="private-dining-title"
            eyebrow="Private dining & events"
            title={
              <>
                Gather around <em className="text-ember">the fire.</em>
              </>
            }
          >
            Birthdays, rehearsal dinners, team nights or a long lunch with old
            friends. Pick a room and we&apos;ll build the menu around your group.
          </SectionHeading>
          <div className="reveal">
            <a href={enquiryHref} className="btn btn-ghost group">
              Plan an event
              <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>

        {/*
          On large screens the cards stick and stack as you scroll: plain CSS
          `position: sticky`, with GSAP shrinking and dimming the card
          underneath. On phones they're a simple list.
        */}
        <ol className="mt-16 space-y-8 lg:space-y-16">
          {privateRooms.map((room, i) => (
            <li
              key={room.name}
              data-stack
              className="relative overflow-hidden rounded-[2rem] border border-line bg-ink shadow-2xl shadow-black/50 lg:sticky"
              style={{ top: `calc(6.5rem + ${i * 1.25}rem)` }}
            >
              <article className="grid lg:grid-cols-[1.1fr_1fr]" aria-labelledby={`room-${i}`}>
                <div className="grain relative aspect-[4/3] lg:aspect-auto lg:min-h-[30rem]">
                  <Image
                    src={room.image}
                    alt={room.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 50vw, 90vw"
                    className="object-cover"
                  />
                  <p className="absolute top-5 left-5 z-10 rounded-full bg-ink/75 px-4 py-1.5 text-sm font-medium backdrop-blur">
                    {room.capacity}
                  </p>
                </div>

                <div className="reveal flex flex-col justify-center p-8 sm:p-12">
                  <p className="font-display text-lg text-ember tabular-nums">
                    {String(i + 1).padStart(2, "0")} / {String(privateRooms.length).padStart(2, "0")}
                  </p>
                  <h3 id={`room-${i}`} className="mt-3 font-display text-3xl font-light sm:text-4xl">
                    {room.name}
                  </h3>
                  <p className="mt-4 leading-relaxed text-pretty text-stone">{room.description}</p>
                  <ul className="mt-6 space-y-2.5">
                    {room.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-cream/85">
                        <CheckIcon className="shrink-0 text-thyme" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-8 border-t border-line pt-6 font-display text-xl">{room.price}</p>
                </div>
              </article>
              <div
                data-stack-shade
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-ink opacity-0"
              />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

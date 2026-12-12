import Image from "next/image";
import interior from "@/assets/images/interior.jpg";
import sharedPlates from "@/assets/images/shared-plates.jpg";
import { SectionHeading } from "@/components/ui";
import { site } from "@/data/site";

const stats = [
  { value: 14, suffix: "", label: "Partner farms within 100 miles" },
  { value: 60, suffix: "+", label: "Natural wines on the list" },
  { value: 1, suffix: "", label: "Open hearth, lit every night" },
];

export function Story() {
  return (
    <section id="story" aria-labelledby="story-title" className="py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-2 lg:gap-24 lg:px-10">
        <div className="relative order-last lg:order-first">
          <div
            data-clip
            data-parallax
            className="grain relative aspect-[4/5] overflow-hidden rounded-[2rem]"
          >
            <Image
              src={interior}
              alt="The dining room at night, warm light over dark wooden tables"
              fill
              placeholder="blur"
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
            />
          </div>
          <div
            data-clip
            data-speed="50"
            className="absolute -right-4 -bottom-10 w-1/2 overflow-hidden rounded-3xl border-8 border-ink shadow-2xl sm:-right-6 lg:-right-8"
          >
            <Image
              src={sharedPlates}
              alt="Shared plates of grilled meat and vegetables, seen from above"
              placeholder="blur"
              sizes="(min-width: 1024px) 20vw, 45vw"
              className="aspect-square object-cover"
            />
          </div>
          <p data-speed="-30" className="absolute top-8 -left-3 rounded-full bg-ember px-5 py-2 text-sm font-semibold text-ink shadow-lg sm:-left-6">
            Since {site.founded}
          </p>
        </div>

        <div>
          <SectionHeading
            id="story-title"
            eyebrow="Our story"
            scrub
            title={
              <>
                A neighbourhood table built around{" "}
                <em className="text-ember">one fire.</em>
              </>
            }
          >
            We opened {site.name} with a simple idea: cook honest, seasonal
            food over real wood, and treat every guest like they&apos;re
            eating in our home. There are no gas burners on the line — just
            oak, cherry and a lot of patience.
          </SectionHeading>

          <p className="reveal mt-5 max-w-2xl leading-relaxed text-stone">
            The menu changes with what our farmers bring through the back door
            each morning. Bread is baked in the embers at 3pm, the smoker runs
            overnight, and our team tastes every sauce before service.
          </p>

          <dl className="reveal mt-12 grid grid-cols-3 gap-6 border-t border-line pt-10">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="mt-2 text-sm leading-snug text-stone">{stat.label}</dt>
                <dd className="font-display text-4xl text-ember tabular-nums sm:text-5xl">
                  <span className="sr-only">
                    {stat.value}
                    {stat.suffix}
                  </span>
                  <span aria-hidden="true" data-count={stat.value} data-suffix={stat.suffix}>
                    {stat.value}
                    {stat.suffix}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

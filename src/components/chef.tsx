import Image from "next/image";
import chefImage from "@/assets/images/chef.jpg";
import { QuoteIcon } from "@/components/icons";
import { site } from "@/data/site";

const milestones = [
  { year: "2009", text: "Trained in classic French technique in Lyon" },
  { year: "2014", text: "Cooked live-fire in the Basque Country" },
  { year: "2019", text: `Lit the first fire at ${site.name}` },
];

export function Chef() {
  return (
    <section
      id="chef"
      aria-labelledby="chef-title"
      className="relative overflow-hidden bg-coal py-24 lg:py-36"
    >
      <div
        aria-hidden="true"
        className="absolute top-1/2 -right-40 size-[40rem] -translate-y-1/2 rounded-full bg-ember/10 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 lg:grid-cols-[5fr_6fr] lg:gap-24 lg:px-10">
        <figure
          data-clip
          data-parallax
          className="grain relative aspect-[3/4] overflow-hidden rounded-[2rem]"
        >
          <Image
            src={chefImage}
            alt="The head chef's tattooed hands plating greens with fine tweezers"
            fill
            placeholder="blur"
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="object-cover object-top"
          />
          <figcaption className="absolute inset-x-4 bottom-4 z-10 rounded-2xl border border-line bg-ink/70 px-5 py-4 backdrop-blur-md">
            <p className="font-display text-xl">Elena Marsh</p>
            <p className="text-sm text-stone">Chef &amp; co-owner</p>
          </figcaption>
        </figure>

        <div>
          <p className="eyebrow reveal">Meet the chef</p>
          <h2
            id="chef-title"
            data-split
            className="mt-4 font-display text-4xl leading-[1.05] font-light text-balance sm:text-5xl"
          >
            &ldquo;Fire is the oldest ingredient we have.&rdquo;
          </h2>

          <blockquote className="reveal relative mt-8 border-l-2 border-ember pl-6">
            <QuoteIcon className="absolute -top-2 -left-3 bg-coal text-xl text-ember" />
            <p className="text-lg leading-relaxed text-pretty text-cream/85">
              I want every plate to taste of where it came from — the farm, the
              season and the wood it was cooked over. We keep things simple so
              the ingredients can speak, and we let the fire do the rest.
            </p>
          </blockquote>

          {/* The line fills and each dot lights up as it scrolls past (data-timeline). */}
          <div data-timeline className="relative mt-12">
            <span aria-hidden="true" className="absolute top-3 bottom-3 left-20 w-px bg-line">
              <span data-timeline-fill className="absolute inset-0 origin-top bg-ember" />
            </span>
            <ol className="space-y-6">
              {milestones.map((m) => (
                <li key={m.year} className="reveal relative flex gap-6">
                  <span className="w-14 shrink-0 font-display text-2xl text-ember">
                    {m.year}
                  </span>
                  <span
                    aria-hidden="true"
                    data-timeline-dot
                    className="absolute top-3 left-20 size-2.5 -translate-x-1/2 rounded-full bg-ember shadow-[0_0_0_4px_var(--color-coal),0_0_14px_2px_rgb(232_135_58/0.6)] transition duration-500 data-dim:scale-50 data-dim:bg-stone data-dim:shadow-[0_0_0_4px_var(--color-coal)]"
                  />
                  <span className="pt-1 pl-6 text-stone">{m.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

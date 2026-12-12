import Image from "next/image";
import { GymHeading, Intensity } from "@/components/gym/ui";
import { CLASS_ORDER, classTypes } from "@/data/gym";

export function GymClasses() {
  return (
    <section id="classes" data-hpin aria-labelledby="classes-title" className="overflow-x-clip py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <GymHeading
          id="classes-title"
          eyebrow="Classes"
          title={
            <>
              Four ways to <span className="text-volt">train.</span>
            </>
          }
        >
          Every class is coached, capped and planned in blocks, so you get
          stronger week after week instead of just getting tired.
        </GymHeading>

        <ul data-hpin-track className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 hpin:relative hpin:flex hpin:snap-x hpin:snap-mandatory hpin:overflow-x-auto">
          {CLASS_ORDER.map((id, i) => {
            const item = classTypes[id];
            return (
              <li key={id} className="group hpin:w-[clamp(20rem,30vw,28rem)] hpin:shrink-0 hpin:snap-start">
                <div
                  data-clip
                  className="shine relative aspect-[4/5] overflow-hidden rounded-3xl border border-line bg-coal transition-[border-color,box-shadow] duration-500 pointer-fine:group-hover:border-volt/60 pointer-fine:group-hover:shadow-[0_0_48px_-12px_rgb(198_244_50/0.55)]"
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    placeholder="blur"
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
                  <p
                    aria-hidden="true"
                    data-scramble="digits"
                    className="absolute top-4 left-5 font-display text-2xl text-cream/80 tabular-nums"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <div className="absolute inset-x-5 bottom-5">
                    <h3 className="font-display text-5xl uppercase">{item.name}</h3>
                    <p className="mt-2 flex items-center gap-3 text-sm text-cream/80">
                      <span>{item.minutes} min</span>
                      <span aria-hidden="true" className="h-3 w-px bg-cream/30" />
                      <Intensity level={item.intensity} />
                    </p>
                  </div>
                </div>
                <p className="reveal mt-4 px-1 leading-relaxed text-pretty text-stone">
                  {item.description}
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

import Image from "next/image";
import { SectionHeading } from "@/components/ui";
import { signatureDishes } from "@/data/menu";

export function SignatureDishes() {
  return (
    <section data-hpin aria-labelledby="signature-title" className="overflow-x-clip bg-coal py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <SectionHeading
            id="signature-title"
            eyebrow="From the hearth"
            title="Signature plates"
          >
            The dishes our regulars order before they&apos;ve even sat down.
          </SectionHeading>
          <div className="reveal">
            <a href="#menu" className="btn btn-ghost">
              See the full menu
            </a>
          </div>
        </div>

        <ul data-hpin-track className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4 hpin:relative hpin:flex hpin:snap-x hpin:snap-mandatory hpin:overflow-x-auto hpin:pb-12">
          {signatureDishes.map((dish, i) => (
            <li
              key={dish.name}
              data-parallax
              className={`reveal group grain relative aspect-[3/4] overflow-hidden rounded-3xl hpin:w-[clamp(20rem,30vw,28rem)] hpin:shrink-0 hpin:snap-start ${
                i % 2 === 1 ? "lg:translate-y-12" : ""
              }`}
            >
              {/* The hover zoom lives on a wrapper so it doesn't fight the scroll parallax on the image. */}
              <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                <Image
                  src={dish.image}
                  alt={dish.alt}
                  fill
                  placeholder="blur"
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 z-10 p-6">
                <p className="text-xs font-semibold tracking-[0.25em] text-ember uppercase">
                  {dish.course}
                </p>
                <h3 className="mt-2 font-display text-2xl leading-tight">{dish.name}</h3>
                <p className="mt-2 max-h-24 overflow-hidden text-sm leading-relaxed text-cream/75 transition-all duration-500 pointer-fine:max-h-0 pointer-fine:opacity-0 pointer-fine:group-hover:max-h-24 pointer-fine:group-hover:opacity-100">
                  {dish.blurb}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

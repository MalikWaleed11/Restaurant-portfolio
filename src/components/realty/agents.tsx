import Image from "next/image";
import { MailIcon, PhoneIcon, QuoteIcon } from "@/components/icons";
import { HomeValue } from "@/components/realty/home-value";
import { RealtyHeading } from "@/components/realty/ui";
import { agency, agents, areas, testimonials, type AgentId } from "@/data/realty";

const tel = (phone: string) => `tel:${phone.replace(/\D/g, "")}`;

export function Agents() {
  return (
    <section id="agents" aria-labelledby="agents-title" className="border-t border-line bg-coal py-24 lg:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <RealtyHeading
          id="agents-title"
          eyebrow="Our agents"
          scrub
          title={
            <>
              Three people, <em className="text-ember">one phone call</em> away.
            </>
          }
        >
          No call centers and no hand-offs: the agent you meet is the one who
          sees you through to the keys.
        </RealtyHeading>

        <ul className="mt-14 grid gap-6 md:grid-cols-3">
          {(Object.keys(agents) as AgentId[]).map((id) => {
            const agent = agents[id];
            return (
              <li key={id} className="reveal">
                <article data-spotlight className="h-full overflow-hidden rounded-3xl border border-line bg-white transition-colors duration-500">
                  <div data-clip className="relative aspect-[4/5] overflow-hidden bg-ash">
                    <Image
                      src={agent.photo.src}
                      alt={agent.photo.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 768px) 33vw, 100vw"
                      className="object-cover object-top"
                    />
                    <p className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold backdrop-blur">
                      <span data-count={agent.homesSold}>{agent.homesSold}</span> homes sold
                    </p>
                  </div>
                  <div className="p-6">
                    <p className="eyebrow">{agent.role}</p>
                    <h3 className="mt-2 font-display text-4xl tracking-tight">{agent.name}</h3>
                    <p className="mt-3 text-pretty text-stone">{agent.bio}</p>
                    <p className="mt-4 text-sm">
                      <span className="text-stone">Knows best: </span>
                      <span className="font-semibold">{agent.areas.map((a) => areas[a].name).join(" & ")}</span>
                    </p>
                    <div className="mt-5 flex flex-col gap-2 border-t border-line pt-5 text-sm">
                      <a href={tel(agent.phone)} className="inline-flex items-center gap-2 hover:text-ember">
                        <PhoneIcon className="text-ember" /> {agent.phone}
                      </a>
                      <a href={`mailto:${agent.email}`} className="inline-flex items-center gap-2 break-all hover:text-ember">
                        <MailIcon className="shrink-0 text-ember" /> {agent.email}
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <h3 className="reveal mt-24 font-display text-4xl tracking-tight sm:text-5xl">
          What our clients say
        </h3>
        <ul className="mt-8 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.name} className="reveal">
              <figure className="flex h-full flex-col rounded-3xl bg-ink p-7">
                <QuoteIcon className="text-3xl text-thyme" />
                <blockquote className="mt-4 flex-1 font-display text-2xl leading-snug text-pretty">
                  {t.quote}
                </blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-bold">{t.name}</span>
                  <span className="text-stone"> · {t.detail}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A short pitch to people who are selling, on the agency's green. */
export function SellBand() {
  const tom = agents.tom;
  return (
    <section aria-labelledby="sell-title" className="bg-ember text-ink">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-20 lg:grid-cols-[1fr_1fr] lg:gap-16 lg:px-10 lg:py-28">
        <div>
          <p className="text-xs font-semibold tracking-[0.3em] uppercase opacity-80">Selling?</p>
          <h2 id="sell-title" data-split className="mt-4 font-display text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl">
            Find out what your home is worth, <em>for free.</em>
          </h2>
          <p className="reveal mt-5 max-w-xl text-lg leading-relaxed text-pretty opacity-85">
            Try the quick estimate, then one of us will visit, walk through your
            home and send you an honest price within two days. No pressure, and
            no fee unless it sells.
          </p>
          <div className="reveal mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={tel(tom.phone)} className="btn bg-ink text-cream hover:bg-white">
              <PhoneIcon /> Call {tom.name.split(" ")[0]} on {tom.phone}
            </a>
            <a
              href={`mailto:${agency.email}?subject=${encodeURIComponent("Home valuation")}`}
              className="btn border border-ink/40 text-ink hover:border-ink hover:bg-ink/10"
            >
              <MailIcon /> Email for a valuation
            </a>
          </div>
        </div>
        <div className="reveal">
          <HomeValue />
        </div>
      </div>
    </section>
  );
}

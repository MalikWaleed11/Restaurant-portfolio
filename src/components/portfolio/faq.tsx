import { PlusIcon } from "@/components/icons";
import { faqs } from "@/data/portfolio";
import { PixelIcon } from "./pixel-icon";

/**
 * Questions people ask before hiring me. Native <details>, so it works
 * without JavaScript, and sharing a name means one answer is open at a time.
 */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line px-6 py-24 lg:px-10 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <PixelIcon name="question" className="reveal" />
          <p className="chip reveal mt-5">FAQ</p>
          <h2 id="faq-title" data-split className="mt-5 font-display text-[clamp(2.25rem,4.8vw,3.75rem)] leading-[1.04] text-balance">
            Questions, <em className="text-ember">answered.</em>
          </h2>
          <p className="reveal mt-5 max-w-sm leading-relaxed text-pretty text-stone">
            The things people usually ask before we start. Anything else?{" "}
            <a href="#contact-form" className="text-cream underline decoration-ember underline-offset-4 transition hover:text-ember">
              Just ask.
            </a>
          </p>
        </div>

        <div className="reveal border-t border-line">
          {faqs.map((faq, i) => (
            <details key={faq.question} name="faq" open={i === 0} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center gap-5 py-6 text-lg text-balance transition hover:text-ember sm:text-xl [&::-webkit-details-marker]:hidden">
                <span className="font-mono text-xs text-stone tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">{faq.question}</span>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-line text-stone transition-transform duration-300 group-open:rotate-45 group-open:text-ember">
                  <PlusIcon />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 pl-9 leading-relaxed text-pretty text-stone">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

import { PlusIcon } from "@/components/icons";
import { SectionHeading } from "@/components/ui";
import { faqs } from "@/data/portfolio";

/**
 * Questions people ask before hiring me. Native <details>, so it works
 * without JavaScript, and sharing a name means one answer is open at a time.
 */
export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="border-t border-line bg-coal py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.5fr] lg:gap-20 lg:px-10">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            id="faq-title"
            eyebrow="FAQ"
            title={
              <>
                Questions, <em className="text-ember">answered.</em>
              </>
            }
          >
            The things people usually ask before we start. Anything else? Just ask.
          </SectionHeading>
        </div>

        <div className="reveal border-t border-line">
          {faqs.map((faq, i) => (
            <details key={faq.question} name="faq" open={i === 0} className="faq group border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 font-display text-xl text-balance transition hover:text-ember sm:text-2xl [&::-webkit-details-marker]:hidden">
                {faq.question}
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ember transition-transform duration-300 group-open:rotate-45">
                  <PlusIcon />
                </span>
              </summary>
              <p className="max-w-2xl pb-7 leading-relaxed text-pretty text-stone">{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

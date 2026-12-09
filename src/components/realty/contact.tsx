import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { HoursTable, OpenStatusBadge } from "@/components/open-status";
import { ViewingForm } from "@/components/realty/viewing-form";
import { RealtyHeading } from "@/components/realty/ui";
import { agency } from "@/data/realty";

const phoneHref = `tel:${agency.phone.replace(/\D/g, "")}`;

export function Contact() {
  const { street, city, region, postalCode } = agency.address;

  return (
    <section id="contact" aria-labelledby="contact-title" className="py-24 lg:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:px-10">
        <div>
          <RealtyHeading
            id="contact-title"
            eyebrow="Book a viewing"
            title={
              <>
                Come and see it <em className="text-ember">in person.</em>
              </>
            }
          >
            Pick a home and a day, and the listing agent will confirm within a
            working day. Not sure yet? Choose a chat with an agent instead.
          </RealtyHeading>

          <div className="reveal mt-10 rounded-3xl border border-line bg-white p-6 sm:p-8">
            <address className="grid gap-4 not-italic">
              <p className="flex gap-3">
                <PinIcon className="mt-1 shrink-0 text-ember" />
                <span>
                  {street}
                  <br />
                  {city}, {region} {postalCode}
                </span>
              </p>
              <p className="flex items-center gap-3">
                <PhoneIcon className="shrink-0 text-ember" />
                <a href={phoneHref} className="hover:text-ember">
                  {agency.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MailIcon className="shrink-0 text-ember" />
                <a href={`mailto:${agency.email}`} className="hover:text-ember">
                  {agency.email}
                </a>
              </p>
            </address>

            <h3 className="mt-8 flex items-center gap-2 border-t border-line pt-6 font-display text-3xl">
              <ClockIcon className="text-2xl text-ember" /> Office hours
            </h3>
            <OpenStatusBadge className="mt-4 !bg-coal" hours={agency.hours} timeZone={agency.timeZone} />
            <HoursTable hours={agency.hours} timeZone={agency.timeZone} />
          </div>
        </div>

        <div className="reveal lg:pt-24">
          <ViewingForm />
        </div>
      </div>
    </section>
  );
}

import { ClockIcon, MailIcon, PhoneIcon, PinIcon } from "@/components/icons";
import { HoursTable, OpenStatusBadge } from "@/components/open-status";
import { SectionHeading } from "@/components/ui";
import { site } from "@/data/site";

export function Visit() {
  const { street, city, region, postalCode } = site.address;

  return (
    <section id="visit" aria-labelledby="visit-title" className="bg-coal py-24 lg:py-36">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <SectionHeading id="visit-title" eyebrow="Visit us" title="Find your way to the fire">
          In the heart of the Pearl District, two blocks from the streetcar.
          Walk-ins are always welcome at the bar.
        </SectionHeading>

        <div className="mt-16 grid gap-8 lg:grid-cols-3">
          <div className="reveal rounded-3xl border border-line bg-ink p-8 lg:col-span-1">
            <div className="flex items-center justify-between gap-4">
              <h3 className="flex items-center gap-2 font-display text-2xl">
                <ClockIcon className="text-ember" /> Hours
              </h3>
            </div>
            <OpenStatusBadge className="mt-5" />
            <HoursTable />
          </div>

          <div className="reveal relative min-h-[26rem] overflow-hidden rounded-3xl border border-line bg-ink lg:col-span-2">
            <StylisedMap />
            <address className="absolute right-4 bottom-4 left-4 grid gap-4 rounded-2xl border border-line bg-ink/80 p-6 not-italic backdrop-blur-md sm:right-auto sm:max-w-sm">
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
                <a href={`tel:${site.phone.replace(/\D/g, "")}`} className="hover:text-ember">
                  {site.phone}
                </a>
              </p>
              <p className="flex items-center gap-3">
                <MailIcon className="shrink-0 text-ember" />
                <a href={`mailto:${site.email}`} className="hover:text-ember">
                  {site.email}
                </a>
              </p>
            </address>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A hand-drawn SVG street map — no third-party map embed or API key needed. */
function StylisedMap() {
  return (
    <svg
      viewBox="0 0 800 500"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 size-full"
      role="img"
      aria-label="Map showing the restaurant near the river, between Cinder Lane and Alder Street"
      data-map
    >
      <defs>
        <pattern id="blocks" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="#14110e" />
          <rect x="8" y="8" width="64" height="64" rx="6" fill="#1b1814" />
        </pattern>
        <radialGradient id="glow">
          <stop offset="0" stopColor="#e8873a" stopOpacity="0.45" />
          <stop offset="1" stopColor="#e8873a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="500" fill="url(#blocks)" />
      {/* River */}
      <path
        d="M560 -10 C 520 120, 640 200, 600 320 S 640 460, 700 520 L 820 520 L 820 -10 Z"
        fill="#1d2a2c"
        data-map-fade
      />
      {/* Park */}
      <rect x="168" y="88" width="144" height="144" rx="10" fill="#1f2a1c" data-map-fade />
      {/* Main streets */}
      <g stroke="#2c2620" strokeWidth="14" fill="none">
        <path d="M0 240 H 620" data-draw />
        <path d="M400 0 V 500" data-draw />
        <path d="M0 400 C 200 380, 380 420, 560 380" data-draw />
      </g>
      {/* Streetcar line */}
      <path
        d="M0 320 H 590"
        stroke="#e8873a"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeDasharray="10 8"
        data-map-fade
      />
      <g data-map-fade fill="#b8ac99" fontSize="13" fontFamily="system-ui, sans-serif" letterSpacing="2">
        <text x="40" y="232">CINDER LANE</text>
        <text x="440" y="312" fill="#c4651f">STREETCAR</text>
        <text x="412" y="70" transform="rotate(90 412 70)">ALDER ST</text>
        <text x="214" y="165" fill="#9db387">PARK</text>
        <text x="640" y="120" fill="#6f8f93">RIVER</text>
      </g>
      {/* Pin */}
      <circle cx="400" cy="240" r="90" fill="url(#glow)" data-map-glow />
      <circle cx="400" cy="240" r="12" fill="#e8873a" stroke="#0f0d0b" strokeWidth="4" data-map-pin />
    </svg>
  );
}

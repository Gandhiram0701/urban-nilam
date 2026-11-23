import MaskReveal from "@/components/MaskReveal";
import PillButton from "@/components/PillButton";

/**
 * Home hero — rebuilt per audit §05.
 *  - Serif hook names the outcome a buyer wants (the "ache").
 *  - Real land imagery does the emotional work; above the fold on mobile.
 *  - ONE warm primary CTA ("Book a site visit"); "See our plots" demoted
 *    to a quiet text link (audit §06 — one primary, not two equals).
 *  - A confident proof line replaces the old coordinate bar + 0+ counters.
 *
 * Replace HERO_IMAGE with a real aerial / land photograph (the client asked
 * for "a few hero images only" — restrained, editorial).
 */
const HERO_IMAGE =
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1600&q=80";

interface Props {
  foundedYear: number;
}

export default function Hero({ foundedYear }: Props) {
  return (
    <section className="pt-[72px] pb-5 px-10 max-md:px-5 max-md:pt-8">
      <div className="max-w-content-max mx-auto">
        <div className="grid grid-cols-[1.1fr_0.9fr] gap-[56px] items-center mb-16 max-md:grid-cols-1 max-md:gap-7 max-md:mb-10">
          {/* Copy — order 2 on mobile so the image leads above the fold */}
          <div className="max-md:order-2">
            <div className="eyebrow text-brass mb-6 max-md:mb-4">
              DTCP-approved · RERA-registered · clear title
            </div>
            <h1 className="serif text-[72px] leading-[0.98] tracking-[-0.03em] m-0 max-md:text-[34px]">
              <MaskReveal>Land your family</MaskReveal>
              <br />
              <MaskReveal delay={150}>
                <span className="italic">won&rsquo;t have to question.</span>
              </MaskReveal>
            </h1>
            <p className="font-body text-[18px] leading-[1.65] opacity-78 max-w-[460px] mt-6 mb-0 max-md:text-[16px]">
              Plotted developments across Coimbatore &amp; Chennai — every title
              read, every line drawn before the first spade turns.
            </p>
            <div className="flex gap-[14px] items-center mt-8 flex-wrap max-md:mt-6">
              <PillButton href="/contact" variant="brass" size="lg">
                Book a site visit →
              </PillButton>
              <a
                href="/projects"
                className="eyebrow inline-flex items-center min-h-[44px] px-1 opacity-80 hover:opacity-100 transition-opacity"
              >
                See our plots →
              </a>
            </div>
            <div className="eyebrow opacity-55 mt-7 max-md:mt-6" style={{ fontSize: "12px" }}>
              Since {foundedYear} · 6 projects · every title clean · families already moved in
            </div>
          </div>

          {/* Hero image — leads on mobile (order 1), sits right on desktop */}
          <div className="max-md:order-1">
            <div
              role="img"
              aria-label="Aerial view of an Urban Nilam plotted development in Tamil Nadu"
              className="w-full aspect-[4/5] rounded-lg bg-cover bg-center max-md:aspect-[4/3]"
              style={{ backgroundImage: `url(${HERO_IMAGE})`, background: `#E9E1CE url(${HERO_IMAGE}) center/cover no-repeat` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

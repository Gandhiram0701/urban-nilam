import PillButton from "@/components/PillButton";

interface Props {
  whatsappDigits: string;
}

/**
 * Invitation band (audit §04 step 6 — "one easy next step"). Closes the arc
 * with a single warm action and a low-pressure WhatsApp alternative carrying
 * the same-day human promise (audit §06).
 */
export default function InvitationBand({ whatsappDigits }: Props) {
  return (
    <section className="px-10 pt-10 pb-[140px] max-md:px-5 max-md:pb-20">
      <div className="max-w-content-narrow mx-auto border-t border-espresso/15 pt-20 max-md:pt-12 text-center">
        <h2 className="serif text-[56px] leading-[0.98] tracking-[-0.03em] m-0 max-md:text-[30px]">
          Come stand on the land.
        </h2>
        <p className="font-body text-[18px] leading-[1.6] opacity-78 mt-6 mx-auto max-w-[520px] max-md:text-[16px]">
          Walk a plot, read the papers, ask the hard questions in person. No
          pressure, no hidden costs — just the ground and the facts.
        </p>
        <div className="flex items-center justify-center gap-5 mt-9 flex-wrap max-md:flex-col max-md:gap-4">
          <PillButton href="/contact" variant="brass" size="lg">
            Book a site visit →
          </PillButton>
          {whatsappDigits ? (
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-[15px] opacity-80 hover:opacity-100 transition-opacity inline-flex items-center min-h-[44px]"
            >
              or message us on WhatsApp — same-day reply, in Tamil or English →
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}

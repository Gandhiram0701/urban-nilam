import PillButton from "@/components/PillButton";

interface Props {
  whatsappDigits: string;
}

/** Closing CTA — design.md §4.7. Dark bg, centered. */
export default function ClosingCTA({ whatsappDigits }: Props) {
  return (
    <section className="py-[140px] px-10 bg-espresso text-ivory text-center max-md:py-16 max-md:px-5">
      <div className="max-w-content-narrow mx-auto">
        <div className="eyebrow font-bold mb-10" style={{ fontSize: "14px" }}>Ready when you are</div>
        <h2 className="serif text-[88px] leading-[0.9] tracking-[-0.04em] m-0 mb-14 max-md:text-[32px]">
          Homes begin with the right ground.
        </h2>
        <div className="flex gap-3 justify-center flex-wrap">
          {whatsappDigits ? (
            <PillButton
              href={`https://wa.me/${whatsappDigits}`}
              variant="brass"
              size="xl"
              external
            >
              WhatsApp us →
            </PillButton>
          ) : null}
          <PillButton href="/contact" variant="dark-outlined" size="xl">
            Enquire →
          </PillButton>
        </div>
      </div>
    </section>
  );
}

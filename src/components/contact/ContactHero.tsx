import MaskReveal from "@/components/MaskReveal";
import PillButton from "@/components/PillButton";
import WhatsAppIcon from "@/components/icons/WhatsAppIcon";

interface Props {
  whatsappDigits: string;
  whatsappDisplay: string;
  phone: string;
}

/** Contact hero — design.md §5.1 WhatsApp-first. */
export default function ContactHero({ whatsappDigits, whatsappDisplay, phone }: Props) {
  return (
    <section className="px-10 pt-20 pb-14 max-w-content-max mx-auto max-md:px-5 max-md:pt-14">
      <div className="eyebrow opacity-55 mb-10">[GET IN TOUCH]</div>
      <h1 className="serif text-[72px] leading-[0.9] tracking-[-0.04em] m-0 mb-14 max-w-content-narrow max-md:text-[28px]">
        <MaskReveal>The quickest way</MaskReveal>
        <br />
        <MaskReveal delay={150}>
          <span className="italic opacity-55">is to WhatsApp us.</span>
        </MaskReveal>
      </h1>
      <div className="flex gap-4 flex-wrap">
        {whatsappDigits ? (
          <PillButton
            href={`https://wa.me/${whatsappDigits}`}
            variant="brass"
            size="xxl"
            icon={<WhatsAppIcon width={18} height={18} />}
            external
          >
            WhatsApp — {whatsappDisplay}
          </PillButton>
        ) : null}
        {phone ? (
          <PillButton href={`tel:${phone}`} variant="outlined" size="xxl" external>
            Call — {phone}
          </PillButton>
        ) : null}
      </div>
    </section>
  );
}

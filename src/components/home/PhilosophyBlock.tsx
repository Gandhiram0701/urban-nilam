import MaskReveal from "@/components/MaskReveal";

interface Props {
  eyebrow?: string;
  /** The display headline — rendered large in serif. */
  quote: string;
  /** Optional grey body paragraph rendered beneath the headline. */
  body?: string;
}

/** Full-width pull quote block — design.md §1.8. */
export default function PhilosophyBlock({ eyebrow, quote, body }: Props) {
  const heading = eyebrow ?? "Our philosophy";
  return (
    <section className="py-[60px] pb-[160px] px-10 max-md:pb-16 max-md:px-5">
      <div className="max-w-content-narrow mx-auto">
        <h2 className="serif text-[24px] leading-[1.2] tracking-[-0.01em] opacity-75 mb-10 m-0 max-md:text-[18px]">
          <MaskReveal>{heading}</MaskReveal>
        </h2>
        <p className="serif text-[40px] leading-[1.1] tracking-[-0.02em] m-0 max-md:text-[20px]">
          <MaskReveal>{quote}</MaskReveal>
        </p>
        {body ? (
          <p className="font-body text-[18px] leading-[1.65] opacity-55 mt-8 mb-0 max-w-[640px] max-md:text-[16px]">
            <MaskReveal delay={120}>{body}</MaskReveal>
          </p>
        ) : null}
      </div>
    </section>
  );
}

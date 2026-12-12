import MaskReveal from "@/components/MaskReveal";

interface Props {
  eyebrow?: string;
  quote: string;
}

/** Full-width pull quote block — design.md §1.8. */
export default function PhilosophyBlock({ eyebrow, quote }: Props) {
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
      </div>
    </section>
  );
}

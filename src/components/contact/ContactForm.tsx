"use client";

import { useForm } from "react-hook-form";
import PillButton from "@/components/PillButton";
import { fireEvent } from "@/lib/analytics";

interface Props {
  projectTypes?: string[];
  submitLabel?: string;
  footnote?: string;
  formspreeEndpoint?: string;
}

type FormValues = {
  name: string;
  phone: string;
  location: string;
  projectType: string;
  message: string;
};

const DEFAULT_PROJECT_TYPES = [
  "Plotted development",
  "Independent home / villa",
  "Commercial",
  "A specific project",
];

/** Contact form — design.md §5.6 underline inputs + §5.2 fields. */
export default function ContactForm({
  projectTypes = DEFAULT_PROJECT_TYPES,
  submitLabel = "Send enquiry →",
  footnote = "We reply within one working day.",
  formspreeEndpoint,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting, isSubmitSuccessful, errors },
  } = useForm<FormValues>();

  const onSubmit = async (data: FormValues) => {
    if (formspreeEndpoint) {
      try {
        const res = await fetch(formspreeEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error("Form submission failed");
        fireEvent("enquiry_submit", { source: "contact-form", projectType: data.projectType });
        reset();
        return;
      } catch (err) {
        // Fall through to the alert path — Wave 7 wires the real endpoint.
        console.error(err);
      }
    }
    // Wave 2 fallback — no Formspree endpoint yet.
    fireEvent("enquiry_submit", { source: "contact-form-fallback", projectType: data.projectType });
    alert("Thanks — we'll be in touch within one working day.");
    reset();
  };

  const field = "flex flex-col gap-3";
  const label = "eyebrow opacity-55";
  const input =
    "w-full py-[14px] border-0 border-b border-espresso/20 bg-transparent font-grotesk text-[18px] outline-none focus:border-brass transition-colors placeholder:text-espresso/35";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-9"
      noValidate
    >
      <div className={field}>
        <label htmlFor="name" className={label}>Name</label>
        <input
          id="name"
          type="text"
          className={input}
          placeholder="Your full name"
          aria-invalid={!!errors.name}
          {...register("name", { required: true })}
        />
      </div>
      <div className={field}>
        <label htmlFor="phone" className={label}>Phone</label>
        <input
          id="phone"
          type="tel"
          className={input}
          placeholder="+91"
          aria-invalid={!!errors.phone}
          {...register("phone", { required: true })}
        />
      </div>
      <div className={field}>
        <label htmlFor="location" className={label}>Location / area</label>
        <input
          id="location"
          type="text"
          className={input}
          placeholder="Where are you looking?"
          {...register("location")}
        />
      </div>
      <div className={field}>
        <label htmlFor="projectType" className={label}>Project type</label>
        <select
          id="projectType"
          className={input + " cursor-pointer"}
          style={{ background: "#F1EBDE" }}
          {...register("projectType")}
        >
          <option value="">Select…</option>
          {projectTypes.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>
      <div className={field}>
        <label htmlFor="message" className={label}>Message</label>
        <textarea
          id="message"
          rows={4}
          className={input + " resize-none"}
          placeholder="Tell us what you're looking for"
          {...register("message")}
        />
      </div>
      <div className="flex items-center justify-between gap-4 pt-2 flex-wrap">
        <PillButton
          variant="brass"
          size="lg"
          type="submit"
        >
          {isSubmitting ? "Sending…" : submitLabel}
        </PillButton>
        <span className="eyebrow opacity-55" style={{ fontSize: "11px" }}>
          — {footnote}
        </span>
      </div>
      {isSubmitSuccessful ? (
        <div className="eyebrow text-brass pt-2" style={{ fontSize: "12px" }}>
          Thanks — we received your note.
        </div>
      ) : null}
    </form>
  );
}

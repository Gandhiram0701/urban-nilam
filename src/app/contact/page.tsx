import type { Metadata } from "next";
import { getSiteSettings } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import ContactHero from "@/components/contact/ContactHero";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "The quickest way is to WhatsApp us. Send a note and we'll reply within one working day.",
  path: "/contact",
});

/** +919841296576 → "+91 98412 96576" (10-digit split 5+5 after country code). */
function formatIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 12 || !digits.startsWith("91")) return raw;
  return `+${digits.slice(0, 2)} ${digits.slice(2, 7)} ${digits.slice(7)}`;
}

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappDigits = settings.whatsapp.replace(/\D/g, "");
  // Display the WhatsApp number with the Indian format "+91 98412 96576".
  const whatsappDisplay = formatIndianPhone(settings.whatsapp);

  return (
    <>
      <ContactHero
        whatsappDigits={whatsappDigits}
        whatsappDisplay={whatsappDisplay}
        phone={settings.phone}
      />
      <section className="px-10 pb-24 max-w-content-max mx-auto max-md:px-5">
        <div className="grid grid-cols-[1.2fr_1fr] gap-[100px] items-start max-md:grid-cols-1 max-md:gap-10">
          <ContactForm
            footnote="We reply within one working day."
            formspreeEndpoint={undefined /* wire in session 7 */}
          />
          <ContactInfo
            address={settings.headOfficeAddress || "Coimbatore, Tamil Nadu"}
            phone={settings.phone}
            whatsappDisplay={whatsappDisplay}
            email={settings.email}
            offices={settings.offices}
          />
        </div>
      </section>
    </>
  );
}

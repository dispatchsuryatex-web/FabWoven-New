import type { Metadata } from "next";
import { Faq, PrivateLabel, WhyFabwoven } from "@/components/BrandDetails";
import EnquiryForm from "@/components/EnquiryForm";
import { brand, company, whatsappHref } from "@/content/site";
import s from "./contact.module.css";

export const metadata: Metadata = {
  title: "Contact",
  description: "Order Fabwoven upcycled accessories on WhatsApp: custom colours and sizes, private label, corporate gifting and bulk orders.",
};

export default function Page() {
  return (
    <>
      <section className={s.hero} data-header-theme="light" aria-labelledby="contact-title">
        <div className="container">
          <p className="kicker">{company.strap}</p>
          <h1 id="contact-title" className={`display ${s.title}`}>
            let&apos;s talk<span className="fw-dot">.</span>
          </h1>
          <p className={s.lead}>
            Share your idea, colours and quantity on WhatsApp and we will take it from there. Retailers, gifting brands,
            corporates and exporters welcome.
          </p>
          <div className={s.actions}>
            <a href="#enquiry" className="btn btn-solid" data-cursor="Go">
              Send an enquiry
            </a>
            <a href={whatsappHref} target="_blank" rel="noopener" className="btn btn-ghost" data-cursor="Chat">
              Chat on WhatsApp
            </a>
            <a href={`tel:${brand.whatsapp.replace(/\s/g, "")}`} className={s.phone}>
              {brand.whatsapp}
            </a>
          </div>
        </div>
      </section>
      <EnquiryForm />
      <PrivateLabel />
      <Faq />
      <WhyFabwoven />
    </>
  );
}

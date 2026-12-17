import Link from "next/link";
import { audiences, brand, enquiryHref, isPlaceholder, whatsappHref } from "@/content/site";
import MagneticLink from "./MagneticLink";
import Reveal from "./Reveal";
import s from "./ContactCta.module.css";

/** Closing enquiry call to action, with a route for each audience. */
export default function ContactCta() {
  return (
    <section className={s.section} data-header-theme="light" aria-labelledby="contact-title">
      <div className={`container ${s.grid}`}>
        <div className={s.left}>
          <p className="kicker">(04) Enquiries</p>
          <Reveal as="h2" className={`display ${s.title}`} text="let's make something together." />
          <ul className={s.chips} aria-label="Enquiry type">
            {audiences.map((a) => (
              <li key={a.href}>
                <Link href={a.href} className={s.chip}>
                  {a.label}
                </Link>
              </li>
            ))}
          </ul>
          <p className={s.contact}>
            {!isPlaceholder(brand.email) && <>{brand.email} · </>}
            <a href={whatsappHref} target="_blank" rel="noopener">
              WhatsApp {brand.whatsapp}
            </a>
          </p>
        </div>
        <div className={s.right}>
          <MagneticLink href={enquiryHref} className={s.bubble}>
            <span>Request an Enquiry</span>
            <i aria-hidden="true">→</i>
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}

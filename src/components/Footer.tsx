"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { brand, categories, isPlaceholder, nav, whatsappHref } from "@/content/site";
import { LogoMark, LogoWord } from "./Logo";
import s from "./Footer.module.css";

/** Footer that slides up into place and raises its oversized wordmark as it enters. */
export default function Footer() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) return;
      const el = root.current!;
      gsap.fromTo(
        el.querySelector("[data-footer-inner]"),
        { yPercent: -22 },
        { yPercent: 0, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom bottom", scrub: true } },
      );
      gsap.from(el.querySelectorAll("[data-mark-char]"), {
        yPercent: 100,
        duration: 1.2,
        ease: "power4.out",
        stagger: 0.05,
        scrollTrigger: { trigger: el.querySelector("[data-mark]"), start: "top 98%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <footer ref={root} className={s.footer} data-header-theme="dark">
      <div className={s.inner} data-footer-inner>
        <div className={`container ${s.top}`}>
          <div className={s.brand}>
            <span className={s.logo}>
              <LogoMark size={40} />
              <LogoWord height={22} />
            </span>
            <p>{brand.tagline}</p>
          </div>
          <nav aria-label="Footer" className={s.col}>
            <h2>Explore</h2>
            <ul>
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href}>{n.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={s.col}>
            <h2>Collections</h2>
            <ul>
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link href={`/collections#${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div className={s.col}>
            <h2>Contact</h2>
            <ul>
              <li>
                <a href={whatsappHref} target="_blank" rel="noopener">
                  WhatsApp {brand.whatsapp}
                </a>
              </li>
              {!isPlaceholder(brand.email) && <li>{brand.email}</li>}
              {!isPlaceholder(brand.instagram) && <li>{brand.instagram}</li>}
            </ul>
            <Link href="/contact" className="btn btn-light" style={{ marginTop: 16 }}>
              Request an Enquiry
            </Link>
          </div>
        </div>
        <div className={s.mark} data-mark aria-hidden="true">
          {"fabwoven".split("").map((c, i) => (
            <span key={i} className={s.clip}>
              <span data-mark-char>{c}</span>
            </span>
          ))}
        </div>
        <div className={`container ${s.bottom}`}>
          {/* 2027 at the earliest; later years follow the calendar. */}
          <span>© {Math.max(2027, new Date().getFullYear())} Fabwoven</span>
        </div>
      </div>
    </footer>
  );
}

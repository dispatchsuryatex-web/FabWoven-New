"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { nav, enquiryHref, brand, isPlaceholder } from "@/content/site";
import s from "./MenuOverlay.module.css";

const HIDDEN = "circle(0% at 94% 6%)";
const SHOWN = "circle(150% at 94% 6%)";

type Props = { open: boolean; onClose: () => void };

/** Full-screen menu. Circular wipe from the menu button, links rise in one by one. */
export default function MenuOverlay({ open, onClose }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useGSAP(
    () => {
      const el = ref.current!;
      const reduce = window.matchMedia(REDUCED).matches;
      if (first.current) {
        first.current = false;
        gsap.set(el, { autoAlpha: 0, clipPath: HIDDEN });
        return;
      }
      if (open) {
        gsap.set(el, { autoAlpha: 1 });
        if (reduce) {
          gsap.set(el, { clipPath: SHOWN });
        } else {
          gsap.to(el, { clipPath: SHOWN, duration: 0.9, ease: "power4.inOut", overwrite: true });
          gsap.fromTo(
            el.querySelectorAll("[data-menu-in]"),
            { yPercent: 110 },
            { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.06, delay: 0.35 },
          );
        }
        el.querySelector<HTMLElement>("a")?.focus();
      } else if (reduce) {
        gsap.set(el, { autoAlpha: 0, clipPath: HIDDEN });
      } else {
        gsap.to(el, {
          clipPath: HIDDEN,
          duration: 0.7,
          ease: "power4.inOut",
          overwrite: true,
          onComplete: () => {
            gsap.set(el, { autoAlpha: 0 });
          },
        });
      }
    },
    { dependencies: [open], scope: ref },
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div ref={ref} className={s.overlay} id="site-menu" aria-hidden={!open} role="dialog" aria-label="Site menu">
      <nav className={s.nav} aria-label="Main">
        <ul>
          {nav.map((item) => (
            <li key={item.href} className={s.item}>
              <Link href={item.href} onClick={onClose} tabIndex={open ? 0 : -1} className={s.link} data-menu-in>
                {item.label.toLowerCase()}
                <span className={s.dot}>.</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className={s.side}>
        <Link href={enquiryHref} onClick={onClose} tabIndex={open ? 0 : -1} className="btn btn-light">
          Request an Enquiry
        </Link>
        <p className={s.small}>
          {!isPlaceholder(brand.email) && (
            <>
              {brand.email}
              <br />
            </>
          )}
          WhatsApp {brand.whatsapp}
        </p>
      </div>
    </div>
  );
}

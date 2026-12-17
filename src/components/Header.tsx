"use client";

import Link from "next/link";
import { useRef, useState, useCallback } from "react";
import { gsap, ScrollTrigger, useGSAP, onReady, REDUCED } from "@/lib/gsap";
import { enquiryHref } from "@/content/site";
import Logo from "./Logo";
import MenuOverlay from "./MenuOverlay";
import s from "./Header.module.css";

/**
 * Fixed header. Slides in after the preloader, hides on scroll down and returns
 * on scroll up, gains a soft background once scrolled, and switches to light
 * text over any section marked data-header-theme="dark".
 */
export default function Header() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useGSAP(
    () => {
      const el = ref.current!;
      const reduce = window.matchMedia(REDUCED).matches;
      let hidden = false;

      if (!reduce) gsap.set(el, { yPercent: -120 });
      const stop = onReady(() => {
        if (!reduce) gsap.to(el, { yPercent: 0, duration: 1, ease: "power4.out", delay: 0.3 });
      });

      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          const y = self.scroll();
          el.dataset.solid = y > 40 ? "1" : "0";
          const shouldHide = self.direction === 1 && y > 240;
          if (shouldHide !== hidden && !reduce) {
            hidden = shouldHide;
            // Lets sticky bars below the header move up when it hides.
            document.documentElement.dataset.headerHidden = hidden ? "1" : "0";
            gsap.to(el, { yPercent: hidden ? -120 : 0, duration: 0.5, ease: "power3.out", overwrite: "auto" });
          }
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-header-theme]").forEach((sec) => {
        ScrollTrigger.create({
          trigger: sec,
          start: "top 60px",
          end: "bottom 60px",
          onToggle: (self) => {
            if (self.isActive) setDark(sec.dataset.headerTheme === "dark");
          },
        });
      });
      return stop;
    },
    { scope: ref },
  );

  return (
    <>
      <header ref={ref} className={s.header} data-solid="0" data-dark={dark || open ? "1" : "0"}>
        <Logo className={s.logo} />
        <div className={s.right}>
          <Link href={enquiryHref} className={`btn ${s.cta}`}>
            Request an Enquiry
          </Link>
          <button
            type="button"
            className={s.menuBtn}
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span>{open ? "Close" : "Menu"}</span>
            <i className={s.bubble} aria-hidden="true" />
          </button>
        </div>
      </header>
      <MenuOverlay open={open} onClose={close} />
    </>
  );
}

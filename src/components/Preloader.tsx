"use client";

import { useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP, REDUCED, markReady } from "@/lib/gsap";
import { LogoMark, LogoLetter, LOGO_LETTER_COUNT } from "./Logo";
import s from "./Preloader.module.css";

const LETTERS = Array.from({ length: LOGO_LETTER_COUNT }, (_, i) => i);

/** Counter, woven-mark and wordmark reveal, then a curtain lift into the hero. */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const [gone, setGone] = useState(false);

  useGSAP(
    () => {
      const el = root.current!;
      const html = document.documentElement;

      const finish = () => {
        html.classList.remove("fw-locked");
        setGone(true);
        ScrollTrigger.refresh();
      };

      // The intro plays once per visit; later page loads go straight in.
      const seen = html.classList.contains("fw-seen");
      try {
        sessionStorage.setItem("fw-seen", "1");
      } catch {}
      if (seen || window.matchMedia(REDUCED).matches) {
        markReady();
        finish();
        return;
      }

      html.classList.add("fw-locked");
      const counter = { v: 0 };
      const num = el.querySelector<HTMLElement>("[data-count]")!;

      const tl = gsap.timeline();
      tl.from(`.${s.mark}`, { scale: 0.6, opacity: 0, duration: 0.6, ease: "power3.out" }, 0)
        .from(`.${s.char}`, { yPercent: 110, duration: 0.7, ease: "power4.out", stagger: 0.04 }, 0.1)
        .to(
          counter,
          {
            v: 100,
            duration: 1.2,
            ease: "power2.inOut",
            onUpdate: () => {
              num.textContent = String(Math.round(counter.v));
            },
          },
          0,
        )
        .to(`.${s.content}`, { opacity: 0, y: -24, duration: 0.35, ease: "power2.in" }, ">0.05")
        .add(() => markReady(), ">-0.05")
        .to(el, { yPercent: -100, duration: 0.9, ease: "power4.inOut", onComplete: finish }, "<");
    },
    { scope: root },
  );

  if (gone) return null;

  return (
    <div ref={root} className={s.root} role="status" aria-label="Loading Fabwoven">
      <div className={s.content}>
        <span className={s.mark}>
          <LogoMark className={s.markSvg} />
        </span>
        <span className={s.word} aria-hidden="true">
          {LETTERS.map((i) => (
            <span key={i} className={s.clip}>
              <span className={s.char}>
                <LogoLetter index={i} height={100} className={s.letter} />
              </span>
            </span>
          ))}
        </span>
      </div>
      <p className={s.count} aria-hidden="true">
        <span data-count>0</span>
        <small>%</small>
      </p>
      <noscript>
        <style>{`.${s.root}{display:none!important}`}</style>
      </noscript>
    </div>
  );
}

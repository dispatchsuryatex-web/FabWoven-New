"use client";

import { useCallback, useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import dynamic from "next/dynamic";
import Image from "next/image";
import Reveal from "./Reveal";
import s from "./Hero.module.css";

// three.js is heavy: load the tape in its own chunk, on the client only, so
// the page shell and text arrive first.
const TapeCanvas = dynamic(() => import("./TapeCanvas"), { ssr: false });

/**
 * One-screen hero. On load the Fabwoven tape swirls in and straightens into a
 * band across the middle of the page; then the headline rises above it and
 * the line below fades in.
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const shown = useRef(false);

  useGSAP(
    () => {
      const el = root.current!;
      if (window.matchMedia(REDUCED).matches) return;
      gsap.set(el.querySelectorAll("[data-fade]"), { autoAlpha: 0, y: 18 });
      gsap.set(el.querySelectorAll("[data-save] .fw-line-in"), { yPercent: 115 });
      gsap.set(el.querySelector("[data-sprig]"), { autoAlpha: 0, scale: 0.4, rotate: -35 });
    },
    { scope: root },
  );

  const showText = useCallback(() => {
    const el = root.current;
    if (!el || shown.current || window.matchMedia(REDUCED).matches) return;
    shown.current = true;
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    tl.to(el.querySelectorAll("[data-head] .fw-line-in"), { yPercent: 0, duration: 1.2, stagger: 0.08 }, 0)
      .to(el.querySelectorAll("[data-fade]"), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.15 }, 0.45)
      // SAVE / PLANET / EARTH rises line by line in the corner, then the sprig lands on it.
      .to(el.querySelectorAll("[data-save] .fw-line-in"), { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.7)
      .to(el.querySelector("[data-sprig]"), { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.9, ease: "back.out(2)" }, 1.35);
  }, []);

  return (
    <section ref={root} className={s.hero} data-header-theme="light" aria-label="Fabwoven introduction">
      <div className={s.stage}>
        <TapeCanvas onSettled={showText} className={s.canvas} />
        <div className={s.top} data-head>
          <Reveal as="h1" auto={false} className={`display ${s.h1}`} text="thoughtful accessories. mindfully upcycled." stagger={0.07} />
        </div>
        <p className={s.sub} data-fade>
          Handbags, gifting bags, carriers, organizers, slings and pouches, woven from material given a second life.
        </p>
        <p className={s.save} data-save aria-label="Save planet earth">
          {["SAVE", "PLANET", "EARTH"].map((w) => (
            <span key={w} className="fw-line" aria-hidden="true">
              <span className="fw-line-in">{w}</span>
            </span>
          ))}
          <Image src="/images/brand/sprig.png" alt="" width={200} height={216} className={s.sprig} data-sprig />
        </p>
        <div className={s.cue} data-fade aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import { images, pillars } from "@/content/site";
import Reveal from "./Reveal";
import s from "./Sustainability.module.css";

/**
 * Dark section with a slow background parallax and staggered pillars.
 * No certifications or figures are claimed: every pillar is placeholder copy.
 */
export default function Sustainability() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) return;
      const el = root.current!;
      gsap.fromTo(
        el.querySelector("[data-bg]"),
        { yPercent: -10 },
        { yPercent: 10, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.from(el.querySelectorAll("[data-pillar]"), {
        y: 48,
        autoAlpha: 0,
        duration: 1,
        ease: "power3.out",
        stagger: 0.14,
        scrollTrigger: { trigger: el.querySelector("[data-pillars]"), start: "top 82%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.section} data-header-theme="dark" aria-labelledby="sus-title">
      <div className={s.bg} data-bg aria-hidden="true">
        <Image src={images.sustainability} alt="" fill sizes="100vw" className={s.bgImg} />
      </div>
      <div className={`container ${s.inner}`}>
        <p className="kicker" style={{ color: "var(--beige)" }}>
          (03) Sustainability
        </p>
        <Reveal as="h2" className={`display ${s.title}`} text="upcycled, not discarded." />
        <ul className={s.pillars} data-pillars>
          {pillars.map((p, i) => (
            <li key={i} className={s.pillar} data-pillar>
              <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

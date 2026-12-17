"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP, REDUCED, onReady } from "@/lib/gsap";
import { company, images, whyFabwoven } from "@/content/site";
import MaskImage from "./MaskImage";
import Reveal from "./Reveal";
import s from "./BrandIntro.module.css";

const STATEMENT = "Thoughtful accessories, mindfully upcycled. Repurposed to wow.";
// Four strengths shown under the intro copy (desktop and phone).
const STRENGTHS = whyFabwoven.filter((w) =>
  ["Direct manufacturer", "Upcycled fabric", "Custom colours & sizes", "Quality checked"].includes(w.title),
);
// Phone only: one short line beside each word of SAVE / PLANET / EARTH.
const NOTES = ["Upcycled fabric.", "Made in India.", "Made to order."];

/**
 * Opening screen of the homepage. Once the preloader lifts, the headline
 * rises word by word, the tree sprig grows in on the
 * right and keeps swaying, and the copy below fades up.
 */
export default function BrandIntro() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      if (window.matchMedia(REDUCED).matches) return;
      const words = el.querySelectorAll("[data-head] .fw-line-in");
      const sprig = el.querySelector("[data-sprig]");
      const fades = el.querySelectorAll("[data-fade]");
      const save = el.querySelectorAll("[data-save]");
      const notes = el.querySelectorAll("[data-note]");

      gsap.set(sprig, { autoAlpha: 0, scale: 0.4, rotate: -35 });
      gsap.set(fades, { autoAlpha: 0, y: 18 });
      gsap.set(save, { yPercent: 115 });
      gsap.set(notes, { autoAlpha: 0, x: -14 });

      return onReady(() => {
        gsap
          .timeline({ defaults: { ease: "power4.out" }, delay: 0.2 })
          .to(words, { yPercent: 0, duration: 1.2, stagger: 0.07 }, 0)
          // SAVE / PLANET / EARTH rises line by line, then the sprig lands on it.
          .to(save, { yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.7)
          .to(notes, { autoAlpha: 1, x: 0, duration: 0.9, stagger: 0.12 }, 0.85)
          .to(sprig, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.9, ease: "back.out(2)" }, 1.2)
          .to(fades, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.15 }, 1.1)
          .to(sprig, { rotate: 4, duration: 2.4, ease: "sine.inOut", yoyo: true, repeat: -1 }, ">");
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.section} data-header-theme="light" aria-label="Fabwoven introduction">
      <div className={`container ${s.grid}`}>
        <div className={s.head} data-head>
          <Reveal as="h1" auto={false} className={`display ${s.statement}`} text={STATEMENT} />
        </div>
        <div className={s.saveRow}>
          <ul className={s.notes}>
            {NOTES.map((n) => (
              <li key={n} data-note>
                {n}
              </li>
            ))}
          </ul>
        <p className={s.tree} aria-label="Save planet earth">
          <Image src="/images/brand/sprig.png" alt="" width={200} height={216} className={s.sprig} data-sprig priority />
          {["SAVE", "PLANET", "EARTH"].map((w) => (
            <span key={w} className={`fw-line ${s.saveLine}`} aria-hidden="true">
              <span className="fw-line-in" data-save>
                {w}
              </span>
            </span>
          ))}
        </p>
        </div>
        <div className={s.media} data-fade>
          <MaskImage src={images.intro} alt="Upcycled woven fabric, close-up" ratio="4 / 5" sizes="(min-width: 900px) 34vw, 90vw" />
        </div>
        <div className={s.copy} data-fade>
          <p>Made in India. Direct from the manufacturer.</p>
          <p>{company.intro}</p>
          <Link href="/about" className="btn btn-ghost" data-cursor="Read">
            About Fabwoven
          </Link>
          <ul className={s.strengths}>
            {STRENGTHS.map((w, i) => (
              <li key={w.title}>
                <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                <strong>{w.title}</strong>
                <span>{w.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

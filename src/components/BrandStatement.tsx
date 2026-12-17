"use client";

import { useRef } from "react";
import { gsap, useGSAP, REDUCED } from "@/lib/gsap";
import s from "./BrandStatement.module.css";

const ROWS = [
  { text: "mindfully upcycled.", dir: -1 },
  { text: "thoughtfully woven.", dir: 1 },
];

/** Oversized statement rows that slide in opposite directions as you scroll. */
export default function BrandStatement() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) return;
      root.current!.querySelectorAll<HTMLElement>("[data-row]").forEach((row) => {
        const dir = Number(row.dataset.dir);
        gsap.fromTo(
          row,
          { xPercent: dir === -1 ? 8 : -28 },
          {
            xPercent: dir === -1 ? -28 : 8,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: 0.6 },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.section} data-header-theme="light" aria-label="Brand statement">
      <p className="sr-only">Thoughtful accessories, mindfully upcycled.</p>
      <div aria-hidden="true">
        {ROWS.map((r) => (
          <div key={r.text} className={s.row} data-row data-dir={r.dir}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`display ${s.word}`}>
                {r.text.replace(".", "")}
                <span className="fw-dot">.</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

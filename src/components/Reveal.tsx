"use client";

import { useRef, type ElementType } from "react";
import { gsap, ScrollTrigger, useGSAP, REDUCED } from "@/lib/gsap";

type Props = {
  text: string;
  as?: ElementType;
  className?: string;
  /** true: plays when scrolled into view. false: a parent timeline plays it (hero). */
  auto?: boolean;
  delay?: number;
  stagger?: number;
};

/**
 * Masked word-by-word text reveal. A trailing full stop is rendered in the
 * accent colour. The full sentence stays available to screen readers.
 */
export default function Reveal({ text, as: Tag = "h2", className, auto = true, delay = 0, stagger = 0.07 }: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = text.split(" ");

  useGSAP(
    () => {
      const el = ref.current;
      if (!el || window.matchMedia(REDUCED).matches) return;
      const inners = el.querySelectorAll(".fw-line-in");
      gsap.set(inners, { yPercent: 115 });
      if (!auto) return;
      ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => gsap.to(inners, { yPercent: 0, duration: 1.1, ease: "power4.out", stagger, delay }),
      });
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} className={className} aria-label={text} data-reveal>
      {words.map((w, i) => {
        const m = w.match(/^(.*?)(\.+)$/);
        return (
          <span key={i} aria-hidden="true">
            <span className="fw-line">
              <span className="fw-line-in">
                {m ? (
                  <>
                    {m[1]}
                    <span className="fw-dot">{m[2]}</span>
                  </>
                ) : (
                  w
                )}
              </span>
            </span>
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </Tag>
  );
}

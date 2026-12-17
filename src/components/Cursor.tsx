"use client";

import { useRef } from "react";
import { gsap, useGSAP, REDUCED, FINE_POINTER } from "@/lib/gsap";
import s from "./Cursor.module.css";

/**
 * Follower bubble that appears over elements carrying data-cursor="Label".
 * Desktop pointers only; disabled for touch and reduced motion.
 */
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      if (!window.matchMedia(FINE_POINTER).matches || window.matchMedia(REDUCED).matches) return;
      const el = ref.current!;
      gsap.set(el, { xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });

      const move = (e: PointerEvent) => {
        xTo(e.clientX);
        yTo(e.clientY);
        const t = (e.target as HTMLElement | null)?.closest<HTMLElement>("[data-cursor]");
        if (t) {
          if (label.current) label.current.textContent = t.dataset.cursor ?? "";
          el.dataset.on = "1";
        } else {
          el.dataset.on = "0";
        }
      };
      const leave = () => {
        el.dataset.on = "0";
      };
      window.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", leave);
      return () => {
        window.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", leave);
      };
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={s.cursor} data-on="0" aria-hidden="true">
      <span ref={label} />
    </div>
  );
}

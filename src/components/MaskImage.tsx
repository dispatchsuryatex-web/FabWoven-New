"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP, REDUCED } from "@/lib/gsap";
import s from "./MaskImage.module.css";

type Props = {
  src: string;
  alt: string;
  /** CSS aspect-ratio, e.g. "4 / 5". */
  ratio?: string;
  sizes?: string;
  priority?: boolean;
  /** Wipe-in mask reveal when scrolled into view. */
  reveal?: boolean;
  /** Slow vertical parallax of the picture inside its frame. */
  parallax?: boolean;
  className?: string;
  /** "contain" shows the whole picture, for cut-out product photos. */
  fit?: "cover" | "contain";
};

/** Image frame with mask reveal and parallax. Swap `src` for a real photograph and nothing else changes. */
export default function MaskImage({
  src,
  alt,
  ratio = "4 / 5",
  sizes = "(min-width: 900px) 40vw, 100vw",
  priority = false,
  reveal = true,
  parallax = true,
  className = "",
  fit = "cover",
}: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia(REDUCED).matches) return;
      const el = frame.current!;
      const im = inner.current!;
      if (reveal) {
        gsap.set(el, { clipPath: "inset(100% 0% 0% 0%)" });
        gsap.set(im, { scale: 1.25 });
        ScrollTrigger.create({
          trigger: el,
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.to(el, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "power4.inOut" });
            gsap.to(im, { scale: 1, duration: 1.6, ease: "power3.out" });
          },
        });
      }
      if (parallax) {
        gsap.fromTo(
          im,
          { yPercent: -7 },
          { yPercent: 7, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
        );
      }
    },
    { scope: frame },
  );

  return (
    <div ref={frame} className={`${s.frame} ${fit === "contain" ? s.contain : ""} ${className}`} style={{ aspectRatio: ratio }}>
      <div ref={inner} className={parallax ? s.innerParallax : s.inner}>
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={s.img} />
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRef } from "react";
import { gsap, useGSAP, DESKTOP, NO_PREF } from "@/lib/gsap";
import { featured } from "@/content/site";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import s from "./FeaturedCollection.module.css";

/**
 * Desktop: the section pins and the product row travels sideways as you scroll.
 * Tablet, mobile and reduced motion: a native swipeable row, nothing pinned.
 */
export default function FeaturedCollection() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${NO_PREF}`, () => {
        const t = track.current!;
        t.style.overflow = "visible";
        const distance = () => Math.max(0, t.scrollWidth - window.innerWidth + 2 * parseFloat(getComputedStyle(t).paddingLeft));
        gsap.to(t, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        return () => {
          t.style.overflow = "";
        };
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className={s.section} data-header-theme="light" aria-labelledby="featured-title">
      <div className={`container ${s.head}`}>
        <div>
          <p className="kicker">(01) Featured collection</p>
          <Reveal as="h2" className={`display ${s.title}`} text="made to be noticed." />
        </div>
        <div className={s.headRight}>
          <p>Upcycled woven accessories, made in India and direct from the manufacturer.</p>
          <Link href="/collections" className="btn btn-ghost" data-cursor="Open">
            View all
          </Link>
        </div>
      </div>
      <div ref={track} className={s.track} role="list" aria-label="Featured products">
        {featured.map((p, i) => (
          <div key={p.slug} className={s.item} role="listitem">
            <ProductCard product={p} index={i} />
          </div>
        ))}
      </div>
      <div className={s.progress} aria-hidden="true">
        <div ref={bar} className={s.progressBar} />
      </div>
    </section>
  );
}

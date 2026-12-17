import Link from "next/link";
import { categories } from "@/content/site";
import MaskImage from "./MaskImage";
import Reveal from "./Reveal";
import s from "./CategoryShowcase.module.css";

/** Category tiles. Each tile reveals with a mask as it enters and zooms on hover. */
export default function CategoryShowcase() {
  return (
    <section className={s.section} data-header-theme="light" aria-labelledby="cat-title">
      <div className="container">
        <p className="kicker">(01) Categories</p>
        <Reveal as="h2" className={`display ${s.title}`} text="nine ways to carry it." />
        <ul className={s.grid}>
          {categories.map((c, i) => (
            <li key={c.slug} className={s.cell} data-offset={i % 3}>
              <Link href={`/collections#${c.slug}`} className={s.tile} data-cursor="Explore">
                <div className={s.img}>
                  <MaskImage
                    src={c.image}
                    alt=""
                    ratio="4 / 5"
                    parallax={false}
                    fit={c.cutout ? "contain" : "cover"}
                    sizes="(min-width: 900px) 30vw, 90vw"
                  />
                </div>
                <div className={s.label}>
                  <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className={s.name}>{c.name}</h3>
                    <p className={s.blurb}>{c.blurb}</p>
                  </div>
                  <span className={s.arrow} aria-hidden="true">
                    →
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

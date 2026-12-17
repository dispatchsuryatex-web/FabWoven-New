import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/content/site";
import s from "./ProductCard.module.css";

/**
 * Reusable product card. Driven entirely by the Product type in content/site.ts,
 * so real photos, names, colours, sizes and specs drop in without layout changes.
 */
export default function ProductCard({ product, index }: { product: Product; index?: number }) {
  return (
    <article className={s.card}>
      <Link href={`/collections#${product.slug}`} className={s.link} data-cursor="View" aria-label={`${product.name}, ${product.category}`}>
        <div className={`${s.media} ${product.cutout ? s.mediaCutout : ""}`}>
          <Image
            src={product.image}
            alt=""
            fill
            sizes="(min-width: 900px) 30vw, 80vw"
            className={`${s.img} ${product.cutout ? s.cutout : ""}`}
          />
        </div>
        <div className={s.meta}>
          <div>
            <p className={s.cat}>
              {index !== undefined && <span>{String(index + 1).padStart(2, "0")} · </span>}
              {product.category}
            </p>
            <h3 className={s.name}>{product.name}</h3>
          </div>
          <span className={s.arrow} aria-hidden="true">
            →
          </span>
        </div>
        {(product.colors.length > 0 || product.sizes.length > 0) && (
          <div className={s.details}>
            {product.colors.length > 0 && (
              <ul className={s.swatches} aria-label="Colours">
                {product.colors.map((c) => (
                  <li key={c} style={{ background: c }} />
                ))}
              </ul>
            )}
            {product.sizes.length > 0 && <p className={s.sizes}>{product.sizes.join(" / ")}</p>}
          </div>
        )}
      </Link>
    </article>
  );
}

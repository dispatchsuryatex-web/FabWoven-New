"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  categories,
  company,
  organizer,
  products,
  type Photo,
} from "@/content/site";
import { enquireAbout } from "./EnquiryForm";
import ShareButton from "./ShareButton";
import s from "./Catalogue.module.css";

/** One photo frame, sized to the photo. Tapping it opens the viewer. */
function Shot({
  photo,
  onOpen,
  sizes,
}: {
  photo: Photo;
  onOpen: () => void;
  sizes: string;
}) {
  return (
    <button
      type="button"
      className={`${s.shot} ${photo.cutout ? s.cutout : ""}`}
      style={{ aspectRatio: `${photo.w} / ${photo.h}` }}
      onClick={onOpen}
      aria-label={`Enlarge: ${photo.alt}`}
      data-cursor="View"
    >
      <Image
        src={photo.src}
        alt={photo.alt}
        fill
        sizes={sizes}
        className={s.shotImg}
      />
    </button>
  );
}

/**
 * Product pictures, shop style: thumbnails beside a large picture on desktop,
 * below it on phones. Hovering or tapping a thumbnail shows that picture;
 * tapping the large picture opens the full-screen viewer. Swipe on phones.
 */
function Gallery({ photos, onOpen }: { photos: Photo[]; onOpen: (ph: Photo) => void }) {
  const [active, setActive] = useState(0);
  const startX = useRef(0);
  const ph = photos[active];
  const go = (d: number) => setActive((i) => (i + d + photos.length) % photos.length);

  return (
    <div className={s.gallery} data-single={photos.length === 1 ? "1" : "0"}>
      {photos.length > 1 && (
        <ul className={s.thumbs} aria-label="Pictures">
          {photos.map((t, i) => (
            <li key={t.src}>
              <button
                type="button"
                className={`${s.thumb} ${t.cutout ? s.cutout : ""}`}
                aria-current={i === active}
                aria-label={`Show picture ${i + 1}: ${t.alt}`}
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
              >
                <Image src={t.src} alt="" fill sizes="80px" className={s.shotImg} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        className={`${s.main} ${ph.cutout ? s.cutout : ""}`}
        onClick={() => onOpen(ph)}
        onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - startX.current;
          if (photos.length > 1 && Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        }}
        aria-label={`Enlarge: ${ph.alt}`}
        data-cursor="View"
      >
        <Image
          key={ph.src}
          src={ph.src}
          alt={ph.alt}
          fill
          sizes="(min-width: 900px) 45vw, 92vw"
          className={`${s.shotImg} ${s.mainImg}`}
        />
        {photos.length > 1 && (
          <span className={s.counter} aria-hidden="true">
            {active + 1} / {photos.length}
          </span>
        )}
      </button>
    </div>
  );
}

/**
 * The full catalogue: every category and product, the organizer details,
 * and a full-screen viewer that steps through every photo on the page.
 */
export default function Catalogue() {
  // Every photo on the page, in reading order, for the viewer.
  const all = useMemo(() => {
    const list: Photo[] = [];
    for (const c of categories) {
      for (const p of products.filter((x) => x.categorySlug === c.slug))
        list.push(...p.photos);
      if (c.slug === "organizers") list.push(organizer.vent);
    }
    return list;
  }, []);
  const indexOf = useCallback((ph: Photo) => all.indexOf(ph), [all]);

  const [open, setOpen] = useState<number | null>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const show = useCallback(
    (i: number) => {
      opener.current = document.activeElement as HTMLElement;
      setOpen(((i % all.length) + all.length) % all.length);
    },
    [all.length],
  );
  const step = useCallback(
    (d: number) =>
      setOpen((i) => (i === null ? i : (i + d + all.length) % all.length)),
    [all.length],
  );
  const close = useCallback(() => {
    setOpen(null);
    opener.current?.focus();
  }, []);

  useEffect(() => {
    if (open === null) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, step]);

  // Swipe between photos on touch screens.
  const touchX = useRef(0);

  return (
    <>
      <section
        className={s.hero}
        data-header-theme="light"
        aria-labelledby="collections-title"
      >
        <div className="container">
          <p className="kicker">{company.strap}</p>
          <h1 id="collections-title" className={`display ${s.heroTitle}`}>
            collections<span className="fw-dot">.</span>
          </h1>
          <p className={s.heroLead}>{company.intro}</p>
        </div>
      </section>

      {/* Wrapping the bar with the sections keeps it stuck only while the catalogue is on screen. */}
      <div>
        <nav className={s.chips} aria-label="Categories">
          <ul className="container">
            {categories.map((c) => (
              <li key={c.slug}>
                <a href={`#${c.slug}`}>{c.name}</a>
              </li>
            ))}
          </ul>
        </nav>

        {categories.map((c, ci) => {
          const items = products.filter((p) => p.categorySlug === c.slug);
          return (
            <section
              key={c.slug}
              id={c.slug}
              className={s.cat}
              data-header-theme="light"
              aria-labelledby={`${c.slug}-title`}
            >
              <div className="container">
                <header className={s.catHead}>
                  <span className={s.catNum}>
                    {String(ci + 1).padStart(2, "0")}
                  </span>
                  <div>
                    {c.lead && <p className="kicker">{c.lead}</p>}
                    <h2
                      id={`${c.slug}-title`}
                      className={`display ${s.catTitle}`}
                    >
                      {c.title.toLowerCase()}
                      <span className="fw-dot">.</span>
                    </h2>
                    {c.notes && (
                      <div className={s.notes}>
                        {c.notes.map((n) => (
                          <p key={n}>{n}</p>
                        ))}
                      </div>
                    )}
                  </div>
                </header>

                {c.slug === "organizers" && (
                  <div className={s.organizer}>
                    <ul className={s.features}>
                      {organizer.features.map((f) => (
                        <li key={f.label}>
                          <Image
                            src={f.icon}
                            alt=""
                            width={56}
                            height={56}
                            className={s.featureIcon}
                          />
                          <span>{f.label}</span>
                        </li>
                      ))}
                    </ul>
                    <div className={s.story}>
                      <blockquote>
                        {organizer.story.map((l) => (
                          <p key={l}>{l}</p>
                        ))}
                        <footer>{organizer.storyEnd}</footer>
                      </blockquote>
                      <div className={s.vent}>
                        <p className="kicker">{organizer.technology} →</p>
                        <Shot
                          photo={organizer.vent}
                          onOpen={() => show(indexOf(organizer.vent))}
                          sizes="(min-width: 900px) 30vw, 80vw"
                        />
                      </div>
                    </div>
                    <table className={s.sizes}>
                      <caption className="kicker">
                        3 sizes to suit all styles of storage
                      </caption>
                      <thead>
                        <tr>
                          <th scope="col">Size</th>
                          <th scope="col">Dimensions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {organizer.sizes.map((z) => (
                          <tr key={z.name}>
                            <th scope="row">{z.name}</th>
                            <td>{z.size}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className={s.products}>
                  {items.map((p) => (
                    <article
                      key={p.slug}
                      id={p.slug}
                      className={s.product}
                      aria-labelledby={`${p.slug}-name`}
                    >
                      <Gallery photos={p.photos} onOpen={(ph) => show(indexOf(ph))} />
                      <div className={s.info}>
                        <p className={s.prodCat}>{c.name}</p>
                        <h3 id={`${p.slug}-name`} className={s.name}>
                          {p.name}
                        </h3>
                        {!(items.length === 1 && c.notes) && (
                          <p className={s.desc}>{p.description}</p>
                        )}
                        {(p.colors.length > 0 || p.sizes.length > 0 || p.specs.length > 0) && (
                          <dl className={s.facts}>
                            {p.colors.length > 0 && (
                              <div>
                                <dt>Colours</dt>
                                <dd>
                                  <ul className={s.swatches} aria-label="Colours">
                                    {p.colors.map((col) => (
                                      <li key={col} style={{ background: col }} />
                                    ))}
                                  </ul>
                                </dd>
                              </div>
                            )}
                            {p.sizes.length > 0 && (
                              <div>
                                <dt>Size</dt>
                                <dd className={s.size}>{p.sizes.join(" / ")}</dd>
                              </div>
                            )}
                            {p.specs.length > 0 && (
                              <div>
                                <dt>Features</dt>
                                <dd>
                                  <ul className={s.specs}>
                                    {p.specs.map((sp) => (
                                      <li key={sp}>{sp}</li>
                                    ))}
                                  </ul>
                                </dd>
                              </div>
                            )}
                          </dl>
                        )}
                        <div className={s.actions}>
                          <button
                            type="button"
                            className={`btn btn-solid ${s.enquire}`}
                            onClick={() => enquireAbout(c.slug)}
                          >
                            Enquire
                          </button>
                          <ShareButton name={p.name} hash={p.slug} />
                        </div>
                        <p className={s.made}>Made in India. Direct from the manufacturer.</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          );
        })}
      </div>

      {open !== null && (
        <div
          className={s.viewer}
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
          }}
        >
          <div className={s.viewerBar}>
            <span className={s.count}>
              {open + 1} / {all.length}
            </span>
            <button
              ref={closeBtn}
              type="button"
              className="btn btn-solid"
              onClick={close}
            >
              Close
            </button>
          </div>
          <div
            className={s.stage}
            onClick={(e) => e.target === e.currentTarget && close()}
          >
            <Image
              key={all[open].src}
              src={all[open].src}
              alt={all[open].alt}
              width={all[open].w}
              height={all[open].h}
              sizes="100vw"
              className={s.stageImg}
            />
          </div>
          <div className={s.viewerFoot}>
            <button
              type="button"
              className={s.navBtn}
              onClick={() => step(-1)}
              aria-label="Previous photo"
            >
              ←
            </button>
            <p>{all[open].alt}</p>
            <button
              type="button"
              className={s.navBtn}
              onClick={() => step(1)}
              aria-label="Next photo"
            >
              →
            </button>
          </div>
        </div>
      )}
    </>
  );
}

import { images, materialStories } from "@/content/site";
import MaskImage from "./MaskImage";
import Reveal from "./Reveal";
import s from "./Innovation.module.css";

/** Sticky story on the left, parallax material panels on the right. */
export default function Innovation() {
  return (
    <section className={s.section} data-header-theme="light" aria-labelledby="innov-title">
      <div className={`container ${s.grid}`}>
        <div className={s.sticky}>
          <p className="kicker">(02) Innovation</p>
          <Reveal as="h2" className={`display ${s.title}`} text="breathable by design." />
          <p className={s.lead}>
            Our grandmother wrapped silk sarees in white cloth. She said it’s for breathability. The idea was born: mesh woven technology, with micro air vents in a lightweight woven polyester.
          </p>
          <ul className={s.facts}>
            {materialStories.map((m) => (
              <li key={m.title}>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
        <div className={s.panels}>
          {images.innovation.map((im) => (
            <MaskImage key={im.src} src={im.src} alt={im.alt} ratio="4 / 3" sizes="(min-width: 900px) 52vw, 92vw" />
          ))}
        </div>
      </div>
    </section>
  );
}

import { faqs, privateLabelSteps, whatsappHref, whyFabwoven } from "@/content/site";
import s from "./BrandDetails.module.css";

/** Six reasons to choose Fabwoven. */
export function WhyFabwoven({ kicker = "Why Fabwoven" }: { kicker?: string }) {
  return (
    <section className={s.section} data-header-theme="light" aria-labelledby="why-title" id="why">
      <div className="container">
        <p className="kicker">{kicker}</p>
        <h2 id="why-title" className={`display ${s.title}`}>
          why choose fabwoven<span className="fw-dot">.</span>
        </h2>
        <ul className={s.why}>
          {whyFabwoven.map((w) => (
            <li key={w.title}>
              <h3>{w.title}</h3>
              <p>{w.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The four steps of a private-label order. */
export function PrivateLabel() {
  return (
    <section className={`${s.section} ${s.sand}`} data-header-theme="light" aria-labelledby="oem-title" id="private-label">
      <div className={`container ${s.split}`}>
        <div>
          <p className="kicker">Private label</p>
          <h2 id="oem-title" className={`display ${s.title}`}>
            your brand, our weaving<span className="fw-dot">.</span>
          </h2>
          <a href={whatsappHref} target="_blank" rel="noopener" className="btn btn-solid" data-cursor="Chat">
            Start an enquiry
          </a>
        </div>
        <ol className={s.steps}>
          {privateLabelSteps.map((st, i) => (
            <li key={st.title}>
              <span className={s.stepNum}>{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Common questions, as native disclosure widgets. */
export function Faq() {
  return (
    <section className={s.section} data-header-theme="light" aria-labelledby="faq-title" id="faq">
      <div className={`container ${s.split}`}>
        <div>
          <p className="kicker">Questions</p>
          <h2 id="faq-title" className={`display ${s.title}`}>
            good to know<span className="fw-dot">.</span>
          </h2>
        </div>
        <div className={s.faq}>
          {faqs.map((f) => (
            <details key={f.q}>
              <summary>
                {f.q}
                <span aria-hidden="true">+</span>
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

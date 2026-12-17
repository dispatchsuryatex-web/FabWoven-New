"use client";

import { useEffect, useId, useRef, useState } from "react";
import { categories, enquiryTypes, whatsappNumber } from "@/content/site";
import s from "./EnquiryForm.module.css";

/** Ask the enquiry form, wherever it is on the page, to tick a category. */
export const ENQUIRE_EVENT = "fw:enquire";
export function enquireAbout(categorySlug: string) {
  window.dispatchEvent(new CustomEvent(ENQUIRE_EVENT, { detail: categorySlug }));
  document.getElementById("enquiry")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type Fields = {
  name: string;
  phone: string;
  company: string;
  city: string;
  type: string;
  products: string[];
  quantity: string;
  custom: string;
  date: string;
  message: string;
};

const EMPTY: Fields = {
  name: "",
  phone: "",
  company: "",
  city: "",
  type: "",
  products: [],
  quantity: "",
  custom: "",
  date: "",
  message: "",
};

type Errors = Partial<Record<"name" | "phone" | "type" | "products", string>>;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Please add your name.";
  const digits = f.phone.replace(/\D/g, "");
  if (!digits) e.phone = "Please add a phone or WhatsApp number.";
  else if (digits.length < 8 || digits.length > 15) e.phone = "Please check the number.";
  if (!f.type) e.type = "Please choose an enquiry type.";
  if (f.products.length === 0) e.products = "Please choose at least one product.";
  return e;
}

const formatDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
};

/** The WhatsApp message built from the form, one detail per line. */
export function buildMessage(f: Fields) {
  const typeLabel = enquiryTypes.find((t) => t.value === f.type)?.label ?? "";
  const productNames = categories.filter((c) => f.products.includes(c.slug)).map((c) => c.name);
  const company = [f.company.trim(), f.city.trim()].filter(Boolean).join(", ");
  const lines: [string, string][] = [
    ["Name", f.name.trim()],
    ["Phone", f.phone.trim()],
    [f.company.trim() ? "Company" : "City", company],
    ["Enquiry", typeLabel],
    ["Products", productNames.join(", ")],
    ["Quantity", f.quantity.trim()],
    ["Colours / custom", f.custom.trim()],
    ["Needed by", f.date ? formatDate(f.date) : ""],
    ["Message", f.message.trim()],
  ];
  return [
    "Hello Fabwoven, I'd like to place an enquiry.",
    "",
    ...lines.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
  ].join("\n");
}

/**
 * Enquiry form. Nothing is stored or sent by the website: on submit it opens
 * a WhatsApp chat with Fabwoven, with every detail already typed.
 */
export default function EnquiryForm({ title = "send an enquiry." }: { title?: string }) {
  const id = useId();
  const [f, setF] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [tried, setTried] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Fields>(k: K, v: Fields[K]) =>
    setF((prev) => {
      const next = { ...prev, [k]: v };
      if (tried) setErrors(validate(next));
      return next;
    });

  const toggleProduct = (slug: string, on?: boolean) =>
    setF((prev) => {
      const has = prev.products.includes(slug);
      const want = on ?? !has;
      if (want === has) return prev;
      const next = { ...prev, products: want ? [...prev.products, slug] : prev.products.filter((p) => p !== slug) };
      if (tried) setErrors(validate(next));
      return next;
    });

  // Arriving from a link such as /contact?type=corporate-gifting&product=organizers#enquiry.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const type = q.get("type");
    const product = q.get("product");
    setF((prev) => ({
      ...prev,
      type: type && enquiryTypes.some((t) => t.value === type) ? type : prev.type,
      products:
        product && categories.some((c) => c.slug === product) && !prev.products.includes(product)
          ? [...prev.products, product]
          : prev.products,
    }));
    const onEnquire = (e: Event) => toggleProduct((e as CustomEvent<string>).detail, true);
    window.addEventListener(ENQUIRE_EVENT, onEnquire);
    return () => window.removeEventListener(ENQUIRE_EVENT, onEnquire);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    const errs = validate(f);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage(f))}`;
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else window.location.href = url;
    setSent(true);
  };

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`${id}-${k}-err`} className={s.error} role="alert">
        {errors[k]}
      </p>
    ) : null;
  const described = (k: keyof Errors) => (errors[k] ? `${id}-${k}-err` : undefined);

  return (
    <section id="enquiry" className={s.section} data-header-theme="dark" aria-labelledby={`${id}-title`}>
      <div className={`container ${s.grid}`}>
        <div className={s.intro}>
          <p className={`kicker ${s.kicker}`}>Enquiry</p>
          <h2 id={`${id}-title`} className={`display ${s.title}`}>
            {title}
          </h2>
          <p className={s.lead}>
            Tell us what you need. When you tap send, WhatsApp opens with your enquiry already typed: just press send.
          </p>
          <p className={s.privacy}>Nothing is stored on this website. Your details only go into the WhatsApp message you send.</p>
        </div>

        <form ref={formRef} className={s.form} onSubmit={submit} noValidate>
          <div className={s.row}>
            <label className={s.field}>
              <span>
                Name <b aria-hidden="true">*</b>
              </span>
              <input
                data-field="name"
                type="text"
                autoComplete="name"
                required
                value={f.name}
                onChange={(e) => set("name", e.target.value)}
                aria-invalid={!!errors.name}
                aria-describedby={described("name")}
              />
              {err("name")}
            </label>
            <label className={s.field}>
              <span>
                Phone or WhatsApp number <b aria-hidden="true">*</b>
              </span>
              <input
                data-field="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                placeholder="+91"
                value={f.phone}
                onChange={(e) => set("phone", e.target.value)}
                aria-invalid={!!errors.phone}
                aria-describedby={described("phone")}
              />
              {err("phone")}
            </label>
          </div>

          <div className={s.row}>
            <label className={s.field}>
              <span>Company or brand</span>
              <input type="text" autoComplete="organization" value={f.company} onChange={(e) => set("company", e.target.value)} />
            </label>
            <label className={s.field}>
              <span>City</span>
              <input type="text" autoComplete="address-level2" value={f.city} onChange={(e) => set("city", e.target.value)} />
            </label>
          </div>

          <fieldset className={s.group} aria-describedby={described("type")}>
            <legend>
              Enquiry type <b aria-hidden="true">*</b>
            </legend>
            <div className={s.chips}>
              {enquiryTypes.map((t, i) => (
                <label key={t.value} className={s.chip}>
                  <input
                    type="radio"
                    name={`${id}-type`}
                    value={t.value}
                    checked={f.type === t.value}
                    onChange={() => set("type", t.value)}
                    data-field={i === 0 ? "type" : undefined}
                  />
                  <span>{t.label}</span>
                </label>
              ))}
            </div>
            {err("type")}
          </fieldset>

          <fieldset className={s.group} aria-describedby={described("products")}>
            <legend>
              Products <b aria-hidden="true">*</b> <i>choose one or more</i>
            </legend>
            <div className={s.chips}>
              {categories.map((c, i) => (
                <label key={c.slug} className={s.chip}>
                  <input
                    type="checkbox"
                    value={c.slug}
                    checked={f.products.includes(c.slug)}
                    onChange={() => toggleProduct(c.slug)}
                    data-field={i === 0 ? "products" : undefined}
                  />
                  <span>{c.name}</span>
                </label>
              ))}
            </div>
            {err("products")}
          </fieldset>

          <div className={s.row}>
            <label className={s.field}>
              <span>Quantity</span>
              <input type="number" inputMode="numeric" min={1} value={f.quantity} onChange={(e) => set("quantity", e.target.value)} />
            </label>
            <label className={s.field}>
              <span>Needed by</span>
              <input type="date" value={f.date} onChange={(e) => set("date", e.target.value)} />
            </label>
          </div>

          <label className={s.field}>
            <span>Colours or custom details (logo, sizes)</span>
            <input type="text" value={f.custom} onChange={(e) => set("custom", e.target.value)} />
          </label>

          <label className={s.field}>
            <span>Message</span>
            <textarea rows={3} value={f.message} onChange={(e) => set("message", e.target.value)} />
          </label>

          <div className={s.actions}>
            <button type="submit" className={`btn btn-light ${s.send}`} data-cursor="Send">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.6-1.3.1-.2 0-.3 0-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.8-1.2.2-.6.2-1.1.1-1.2l-.5-.3Z"
                />
              </svg>
              Send on WhatsApp
            </button>
            {sent && (
              <p className={s.sent} role="status">
                WhatsApp is opening with your enquiry. If it did not open,{" "}
                <a href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(buildMessage(f))}`} target="_blank" rel="noopener">
                  tap here
                </a>
                .
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  );
}

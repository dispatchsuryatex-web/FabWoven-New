"use client";

import { useEffect, useRef, useState } from "react";
import s from "./ShareButton.module.css";

/**
 * Share a product. On phones it opens the phone's own share sheet; elsewhere a
 * small menu offers WhatsApp, email and copy link. The link opens the
 * Collections page at that product.
 */
export default function ShareButton({ name, hash }: { name: string; hash: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  const url = () => `${window.location.origin}/collections#${hash}`;
  const text = `${name} by Fabwoven`;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const onShare = async () => {
    const touch = window.matchMedia("(pointer: coarse)").matches;
    if (touch && navigator.share) {
      try {
        await navigator.share({ title: text, text, url: url() });
      } catch {
        /* closed by the visitor */
      }
      return;
    }
    setOpen((v) => !v);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url());
    } catch {
      window.prompt("Copy this link", url());
    }
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      setOpen(false);
    }, 1400);
  };

  return (
    <div ref={wrap} className={s.wrap}>
      <button type="button" className={`btn ${s.btn}`} onClick={onShare} aria-expanded={open} aria-haspopup="menu">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" />
          <circle cx="6" cy="12" r="3" />
          <circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        Share
      </button>
      {open && (
        <div className={s.menu} role="menu">
          <a
            role="menuitem"
            href={`https://wa.me/?text=${encodeURIComponent(`${text}: ${url()}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
          >
            WhatsApp
          </a>
          <a
            role="menuitem"
            href={`mailto:?subject=${encodeURIComponent(text)}&body=${encodeURIComponent(`${text}: ${url()}`)}`}
            onClick={() => setOpen(false)}
          >
            Email
          </a>
          <button role="menuitem" type="button" onClick={copy}>
            {copied ? "Link copied" : "Copy link"}
          </button>
        </div>
      )}
    </div>
  );
}

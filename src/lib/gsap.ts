import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

// Single registration point. Every component imports GSAP from here so there is
// only one animation system in the project.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ ignoreMobileResize: true });
}

export { gsap, ScrollTrigger, useGSAP };

export const REDUCED = "(prefers-reduced-motion: reduce)";
export const NO_PREF = "(prefers-reduced-motion: no-preference)";
export const DESKTOP = "(min-width: 900px)";
export const FINE_POINTER = "(hover: hover) and (pointer: fine)";

declare global {
  interface Window {
    __fwReady?: boolean;
  }
}

/** Called once the preloader hands over to the hero. */
export function markReady() {
  window.__fwReady = true;
  window.dispatchEvent(new Event("fw:ready"));
}

/** Run `fn` now if the preloader has finished, otherwise when it does. */
export function onReady(fn: () => void) {
  if (window.__fwReady) {
    fn();
    return () => {};
  }
  window.addEventListener("fw:ready", fn, { once: true });
  return () => window.removeEventListener("fw:ready", fn);
}

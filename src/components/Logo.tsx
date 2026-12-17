import Link from "next/link";
import { MARK_RING, MARK_STRIPS, WORD_LETTERS, WORD_WIDTH } from "./logoPaths";

/** The Fabwoven mark: woven strips in a ring. Uses currentColor, so it works on any background. */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      data-logo-mark
    >
      <circle cx="50" cy="50" r={MARK_RING.r} fill="none" stroke="currentColor" strokeWidth={MARK_RING.stroke} />
      <path fillRule="evenodd" d={MARK_STRIPS} />
    </svg>
  );
}

/** The Fabwoven wordmark, `height` pixels tall. */
export function LogoWord({ height = 20, className }: { height?: number; className?: string }) {
  return (
    <svg
      width={(height * WORD_WIDTH) / 100}
      height={height}
      viewBox={`0 0 ${WORD_WIDTH} 100`}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      {WORD_LETTERS.map((l, i) => (
        <path key={i} fillRule="evenodd" d={l.d} />
      ))}
    </svg>
  );
}

/** One letter of the wordmark, cropped to its own width (for letter-by-letter reveals). */
export function LogoLetter({ index, height, className }: { index: number; height: number; className?: string }) {
  const l = WORD_LETTERS[index];
  // Start where the previous letter ends, so the spacing stays true.
  const x0 = index === 0 ? 0 : WORD_LETTERS[index - 1].x1;
  const w = l.x1 - x0;
  return (
    <svg
      width={(height * w) / 100}
      height={height}
      viewBox={`${x0} 0 ${w} 100`}
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path fillRule="evenodd" d={l.d} />
    </svg>
  );
}

export const LOGO_LETTER_COUNT = WORD_LETTERS.length;

/** Mark plus wordmark, linking home. */
export default function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={className}
      aria-label="Fabwoven home"
      style={{ display: "inline-flex", alignItems: "center", gap: 10 }}
    >
      <LogoMark size={34} />
      <LogoWord height={19} />
    </Link>
  );
}

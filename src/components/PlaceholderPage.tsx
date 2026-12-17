import Link from "next/link";

/** Temporary shell for internal routes. Replaced page by page after the homepage is approved. */
export default function PlaceholderPage({ title, note }: { title: string; note: string }) {
  return (
    <section
      data-header-theme="light"
      style={{ minHeight: "80svh", display: "grid", alignContent: "center", gap: 24, padding: "160px var(--pad) 96px" }}
    >
      <p className="kicker">Coming in a later phase</p>
      <h1 className="display" style={{ fontSize: "clamp(48px, 9vw, 150px)", color: "var(--forest)" }}>
        {title}
        <span className="fw-dot">.</span>
      </h1>
      <p style={{ maxWidth: "52ch", color: "rgba(24,34,28,.75)" }}>{note}</p>
      <Link href="/" className="btn btn-solid" style={{ justifySelf: "start" }}>
        Back to home
      </Link>
    </section>
  );
}

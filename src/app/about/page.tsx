import type { Metadata } from "next";
import PlaceholderPage from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "About" };

export default function Page() {
  return <PlaceholderPage title="about" note="The About page is a placeholder. Its content is built after the homepage is approved." />;
}

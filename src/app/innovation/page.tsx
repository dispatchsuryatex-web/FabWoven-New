import type { Metadata } from "next";
import PlaceholderPage from "@/components/PlaceholderPage";

export const metadata: Metadata = { title: "Innovation" };

export default function Page() {
  return <PlaceholderPage title="innovation" note="The Innovation page is a placeholder. Its content is built after the homepage is approved." />;
}

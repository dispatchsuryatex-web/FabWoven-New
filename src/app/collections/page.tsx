import type { Metadata } from "next";
import Catalogue from "@/components/Catalogue";
import { WhyFabwoven } from "@/components/BrandDetails";
import EnquiryForm from "@/components/EnquiryForm";

export const metadata: Metadata = {
  title: "Collections",
  description:
    "Ladies handbags, tote bags, gifting bags, wine bottle carriers, breathable organizers, phone slings, charging pouches, pouches and iron box pouches, all upcycled and woven by Fabwoven.",
};

export default function Page() {
  return (
    <>
      <Catalogue />
      <WhyFabwoven />
      <EnquiryForm title="like what you see?" />
    </>
  );
}

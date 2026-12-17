import BrandIntro from "@/components/BrandIntro";
import CategoryShowcase from "@/components/CategoryShowcase";
import Innovation from "@/components/Innovation";
import Sustainability from "@/components/Sustainability";
import BrandStatement from "@/components/BrandStatement";
import ContactCta from "@/components/ContactCta";

export default function Home() {
  return (
    <>
      <BrandIntro />
      <CategoryShowcase />
      <Innovation />
      <Sustainability />
      <BrandStatement />
      <ContactCta />
    </>
  );
}

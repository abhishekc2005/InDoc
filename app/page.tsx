import BgGradient from "@/components/common/bg-gradient";
import CTASection from "@/components/home/cta-section";
import DemoSection from "@/components/home/demo-section";
import HeroSection from "@/components/home/hero-section";
import HowItWorkSection from "@/components/home/how-it-works";
import PricingSection from "@/components/home/pricing-section";
import { Button } from "@/components/ui/button";
import Image from "next/image";
export default function Home() {
  return (
    <div className="relative w-full">

      <div className="flex flex-col ">
        <BgGradient />
        <HeroSection />
        <DemoSection />
        <HowItWorkSection />
        <PricingSection />
        <CTASection/>

      </div>      
    </div>
  );
}

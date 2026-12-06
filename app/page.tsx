import BgGradient from "@/components/common/bg-gradient";
import CTASection from "@/components/home/cta-section";
import DemoSection from "@/components/home/demo-section";
import FAQSection from "@/components/home/faq-section";
import FeaturesSection from "@/components/home/features-section";
import HeroSection from "@/components/home/hero-section";
import HowItWorkSection from "@/components/home/how-it-works";
import PricingSection from "@/components/home/pricing-section";

export default function Home() {
    return (
        <div className="relative w-full">
            <BgGradient />
            <HeroSection />
            <DemoSection />
            <FeaturesSection />
            <HowItWorkSection />
            <PricingSection />
            <FAQSection />
            <CTASection />
        </div>
    );
}

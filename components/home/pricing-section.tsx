import { cn } from "@/lib/utils";
import { containerVariants, listVariant, pricing_plans } from "@/utils/constants";
import { Check, Sparkles } from "lucide-react";
import { MotionDiv, MotionSection } from "../common/motion-wrapper";
import { PricingBuyButton } from "./pricing-buy-button";

type PricingType = {
    name: string;
    description: string;
    price: number;
    items: string[];
    id: string;
    paymentLink: string;
    priceId: string;
};

const PricingCard = ({
    name,
    price,
    description,
    items,
    id,
    paymentLink,
}: PricingType) => {
    const isPro = id === "pro";

    return (
        <MotionDiv
            variants={listVariant}
            className={cn(
                "relative flex w-full flex-col rounded-2xl border bg-white p-7 shadow-sm transition-all duration-200 hover:shadow-md sm:p-8",
                isPro
                    ? "border-rose-300 ring-1 ring-rose-500/20 shadow-rose-500/5"
                    : "border-slate-200/90"
            )}
        >
            {isPro && (
                <span className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                    <Sparkles className="h-3 w-3" />
                    Most Popular
                </span>
            )}

            <div>
                <h3 className="text-lg font-bold capitalize text-slate-950">{name}</h3>
                <p className="mt-1 text-sm text-slate-600">{description}</p>
            </div>

            <div className="mt-6 flex items-baseline gap-1.5 border-b border-slate-100 pb-6">
                <span className="text-4xl font-extrabold tracking-tight text-slate-950">
                    ₹{price}
                </span>
                <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    INR / month
                </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3">
                {items.map((item, idx) => (
                    <li
                        key={idx}
                        className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                        <span
                            className={cn(
                                "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
                                isPro
                                    ? "bg-rose-50 text-rose-600"
                                    : "bg-slate-100 text-slate-700"
                            )}
                        >
                            <Check className="h-3 w-3" />
                        </span>
                        <span>{item}</span>
                    </li>
                ))}
            </ul>

            <div className="mt-8">
                <PricingBuyButton paymentLink={paymentLink} isPro={isPro} />
            </div>
        </MotionDiv>
    );
};

export default function PricingSection() {
    return (
        <MotionSection
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            id="pricing"
            className="scroll-mt-20 border-t border-slate-200/70 bg-white py-16 sm:py-24"
        >
            <div className="container mx-auto max-w-5xl">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                        Pricing
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                        Simple, transparent plans
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        Choose the plan that fits your reading volume. Upgrade or manage your
                        subscription anytime via Stripe.
                    </p>
                </div>

                <div className="mx-auto mt-12 grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
                    {pricing_plans.map((plan) => (
                        <PricingCard key={plan.id} {...plan} />
                    ))}
                </div>
            </div>
        </MotionSection>
    );
}

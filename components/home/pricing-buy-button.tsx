'use client';

import { useUser } from "@clerk/nextjs";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function PricingBuyButton({
    paymentLink,
    isPro,
}: {
    paymentLink: string;
    isPro: boolean;
}) {
    const { user } = useUser();
    const email = user?.emailAddresses?.[0]?.emailAddress;

    const href = email
        ? `${paymentLink}${paymentLink.includes("?") ? "&" : "?"}prefilled_email=${encodeURIComponent(email)}`
        : paymentLink;

    return (
        <a
            href={href}
            className={cn(
                "inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
                isPro
                    ? "bg-rose-600 text-white shadow-sm shadow-rose-500/20 hover:bg-rose-700"
                    : "border border-slate-200 bg-slate-900 text-white hover:bg-slate-800"
            )}
        >
            <span>Get {isPro ? "Pro" : "Basic"}</span>
            <ArrowRight className="h-4 w-4" />
        </a>
    );
}

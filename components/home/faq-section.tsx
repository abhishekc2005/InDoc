'use client';

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
    {
        q: "What file formats and sizes does InDoc support?",
        a: "InDoc supports PDF files up to 32MB. Once uploaded, text across all pages is automatically extracted and formatted into structured sections.",
    },
    {
        q: "How does the AI summarization work?",
        a: "InDoc extracts the document text using LangChain and structures it into key highlights, main takeaways, and actionable notes using OpenAI with automatic Google Gemini failover.",
    },
    {
        q: "Can I read the summary in different formats or export it?",
        a: "Yes. Every summary supports an interactive slide-by-slide viewer as well as a full-document reading mode. You can copy the entire summary to your clipboard or download it as a formatted file.",
    },
    {
        q: "How are subscriptions and usage limits handled?",
        a: "Payments are processed securely through Stripe. When signed in, your active Basic or Pro plan unlocks your workspace and syncs automatically with your account email.",
    },
    {
        q: "Are my uploaded documents private?",
        a: "Yes. All workspace routes (/dashboard, /upload, and /summaries) are protected by Clerk authentication, and summaries are stored under your personal account ID.",
    },
];

export default function FAQSection() {
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section
            id="faq"
            className="scroll-mt-20 border-t border-slate-200/70 bg-slate-50/70 py-16 sm:py-24"
        >
            <div className="container mx-auto max-w-3xl">
                <div className="text-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                        FAQ
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                        Frequently asked questions
                    </h2>
                    <p className="mt-2 text-sm text-slate-600 sm:text-base">
                        Quick answers about PDF uploads, AI processing, and plans.
                    </p>
                </div>

                <div className="mt-10 divide-y divide-slate-200/80 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
                    {faqs.map((item, index) => {
                        const isOpen = openIndex === index;
                        return (
                            <div key={item.q}>
                                <button
                                    type="button"
                                    aria-expanded={isOpen}
                                    onClick={() =>
                                        setOpenIndex(isOpen ? null : index)
                                    }
                                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500/40 sm:px-6 sm:py-5"
                                >
                                    <span className="text-sm font-semibold text-slate-900 sm:text-base">
                                        {item.q}
                                    </span>
                                    <ChevronDown
                                        className={cn(
                                            "h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200",
                                            isOpen && "rotate-180 text-rose-600"
                                        )}
                                    />
                                </button>
                                {isOpen && (
                                    <div className="px-5 pb-5 text-sm leading-relaxed text-slate-600 sm:px-6">
                                        {item.a}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

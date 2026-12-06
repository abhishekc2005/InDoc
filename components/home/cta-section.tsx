import Link from "next/link";
import { Button } from "../ui/button";
import { ArrowRight } from "lucide-react";

export default function CTASection() {
    return (
        <section className="border-t border-slate-200/70 bg-white py-16 sm:py-24">
            <div className="container mx-auto max-w-5xl">
                <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16">
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 left-1/2 h-64 w-[32rem] -translate-x-1/2 rounded-full bg-rose-500/20 blur-3xl"
                    />

                    <div className="relative mx-auto max-w-2xl">
                        <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl">
                            Ready to read smarter and save hours?
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
                            Upload your first PDF and get a clean, structured summary deck in
                            seconds.
                        </p>

                        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                            <Button
                                asChild
                                size="lg"
                                className="h-11 w-full rounded-xl bg-rose-600 px-6 text-sm font-semibold text-white hover:bg-rose-500 sm:w-auto"
                            >
                                <Link href="/upload" className="inline-flex items-center gap-2">
                                    <span>Start Summarizing</span>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>

                            <Button
                                asChild
                                variant="outline"
                                size="lg"
                                className="h-11 w-full rounded-xl border-slate-700 bg-slate-900/80 px-6 text-sm font-semibold text-slate-100 hover:bg-slate-800 hover:text-white sm:w-auto"
                            >
                                <Link href="/#pricing">View Pricing</Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

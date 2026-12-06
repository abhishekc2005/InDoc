import { SummaryViewer } from "../summaries/summary-detail/summary-viewer";
import { DEMO_SUMMARY } from "@/utils/constants";
import { MotionDiv } from "../common/motion-wrapper";
import { Sparkles } from "lucide-react";

export default function DemoSection() {
    return (
        <section className="relative py-16 sm:py-24">
            <div className="container mx-auto max-w-5xl">
                <div className="mx-auto mb-10 max-w-2xl text-center">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-600 shadow-2xs">
                        <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                        Interactive Preview
                    </span>
                    <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                        See how InDoc turns a PDF into structured clarity
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        Explore a real summary output below. Switch between slide-by-slide
                        navigation and full-document reading mode.
                    </p>
                </div>

                <MotionDiv
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.45 }}
                    className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200/90 bg-slate-100/70 p-2 shadow-2xl shadow-slate-900/5 sm:p-3"
                >
                    {/* Subtle window bar */}
                    <div className="mb-2 flex items-center justify-between rounded-xl bg-white/80 px-4 py-2 text-xs text-slate-500">
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                        </div>
                        <span className="font-mono text-[11px] text-slate-500">
                            InDoc Reader — Sample Certificate Summary
                        </span>
                        <span className="w-10" aria-hidden="true" />
                    </div>

                    <SummaryViewer summary={DEMO_SUMMARY} />
                </MotionDiv>
            </div>
        </section>
    );
}

import { ArrowRight, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { Button } from "../ui/button";
import Link from "next/link";
import { MotionDiv, MotionH1, MotionP, MotionSection } from "../common/motion-wrapper";
import { containerVariants, itemVariants } from "@/utils/constants";

export default function HeroSection() {
    return (
        <MotionSection
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="relative overflow-hidden border-b border-slate-200/70 bg-grid-pattern"
        >
            <div className="container mx-auto flex max-w-5xl flex-col items-center py-16 text-center sm:py-24 lg:py-28">
                <MotionDiv variants={itemVariants}>
                    <span className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-rose-700 shadow-2xs backdrop-blur-xs sm:text-sm">
                        <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                        <span>AI-Powered Document Intelligence</span>
                    </span>
                </MotionDiv>

                <MotionH1
                    variants={itemVariants}
                    className="mt-6 max-w-4xl text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl"
                >
                    Turn dense PDFs into{" "}
                    <span className="bg-linear-to-r from-rose-600 via-rose-500 to-orange-500 bg-clip-text text-transparent">
                        clear, structured
                    </span>{" "}
                    summaries in seconds.
                </MotionH1>

                <MotionP
                    variants={itemVariants}
                    className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg lg:text-xl"
                >
                    Upload lengthy reports, contracts, papers, or resumes. InDoc extracts key
                    insights into an interactive summary deck you can read, copy, or export
                    instantly.
                </MotionP>

                <MotionDiv
                    variants={itemVariants}
                    className="mt-9 flex flex-col items-center gap-3 sm:flex-row sm:gap-4"
                >
                    <Button
                        asChild
                        size="lg"
                        className="h-12 w-full rounded-xl bg-rose-600 px-7 text-base font-semibold text-white shadow-lg shadow-rose-500/20 transition-all hover:bg-rose-700 sm:w-auto"
                    >
                        <Link href="/upload" className="inline-flex items-center justify-center gap-2">
                            <span>Start Summarizing</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </Button>

                    <Button
                        asChild
                        variant="outline"
                        size="lg"
                        className="h-12 w-full rounded-xl border-slate-200 bg-white px-7 text-base font-semibold text-slate-800 shadow-2xs transition-all hover:bg-slate-50 hover:text-slate-950 sm:w-auto"
                    >
                        <Link href="/#features" className="inline-flex items-center justify-center gap-2">
                            <FileText className="h-4 w-4 text-slate-500" />
                            <span>Explore Features</span>
                        </Link>
                    </Button>
                </MotionDiv>

                <MotionDiv
                    variants={itemVariants}
                    className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500 sm:text-sm"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        PDFs up to 32MB
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        Slide &amp; full-read modes
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                        Instant copy &amp; download
                    </span>
                </MotionDiv>
            </div>
        </MotionSection>
    );
}

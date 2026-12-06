import { BrainCircuit, FileUp, Sparkles } from "lucide-react";
import { MotionDiv } from "../common/motion-wrapper";

const steps = [
    {
        step: "01",
        icon: FileUp,
        title: "Upload your PDF",
        description:
            "Drag and drop any PDF up to 32MB. Your file is uploaded securely and validated in seconds.",
    },
    {
        step: "02",
        icon: BrainCircuit,
        title: "AI extracts & structures",
        description:
            "InDoc parses the document text and organizes key highlights, main points, and takeaways automatically.",
    },
    {
        step: "03",
        icon: Sparkles,
        title: "Read, copy & export",
        description:
            "Review your summary in interactive slides or full-read mode, copy insights, or download for later.",
    },
];

export default function HowItWorkSection() {
    return (
        <section
            id="how-it-works"
            className="scroll-mt-20 border-t border-slate-200/70 bg-slate-50/70 py-16 sm:py-24"
        >
            <div className="container mx-auto max-w-6xl">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                        How It Works
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                        From raw PDF to clear insights in three steps
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        No complicated prompts or formatting required—just drop your file and get
                        an executive-ready breakdown.
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
                    {steps.map((item, idx) => {
                        const Icon = item.icon;
                        return (
                            <MotionDiv
                                key={item.step}
                                initial={{ opacity: 0, y: 16 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-60px" }}
                                transition={{ duration: 0.4, delay: idx * 0.1 }}
                                className="relative flex flex-col rounded-2xl border border-slate-200/90 bg-white p-6 shadow-2xs"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                                        <Icon className="h-5 w-5" />
                                    </span>
                                    <span className="font-mono text-xs font-semibold text-slate-400">
                                        STEP {item.step}
                                    </span>
                                </div>
                                <h3 className="mt-5 text-lg font-bold text-slate-950">
                                    {item.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {item.description}
                                </p>
                            </MotionDiv>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

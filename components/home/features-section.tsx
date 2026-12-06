import {
    BookOpen,
    Download,
    FileCheck2,
    Layers,
    ShieldCheck,
    Sparkles,
    Briefcase,
    GraduationCap,
    Scale,
    Code2,
} from "lucide-react";

const features = [
    {
        icon: FileCheck2,
        title: "Accurate PDF Text Extraction",
        description:
            "LangChain-powered parsing extracts clean text across multi-page PDFs up to 32MB without manual copy-pasting.",
    },
    {
        icon: Sparkles,
        title: "Resilient Dual-AI Engine",
        description:
            "Primary OpenAI intelligence paired with automatic Google Gemini failover ensures reliable summarization.",
    },
    {
        icon: Layers,
        title: "Interactive Slide & Full Views",
        description:
            "Browse insights section-by-section with keyboard shortcuts or switch to full-document reading mode anytime.",
    },
    {
        icon: Download,
        title: "One-Click Copy & Export",
        description:
            "Copy clean summaries to your clipboard or download formatted text files for notes, docs, and sharing.",
    },
    {
        icon: BookOpen,
        title: "Built-In Reading Metrics",
        description:
            "Every summary includes estimated reading time, word count, and direct access to your original PDF.",
    },
    {
        icon: ShieldCheck,
        title: "Private Personal Workspace",
        description:
            "Authenticated workspace powered by Clerk ensures your uploaded documents and summaries stay scoped to your account.",
    },
];

const useCases = [
    {
        icon: GraduationCap,
        label: "Research & Academics",
        detail: "Distill dense papers and literature reviews into core findings and key terms.",
    },
    {
        icon: Scale,
        label: "Contracts & Policies",
        detail: "Spot obligations, highlights, and key clauses before doing a deep legal review.",
    },
    {
        icon: Code2,
        label: "Technical Specs",
        detail: "Summarize architecture docs, RFCs, and API manuals into quick action points.",
    },
    {
        icon: Briefcase,
        label: "Reports & Resumes",
        detail: "Extract executive takeaways from quarterly decks, proposals, and candidate CVs.",
    },
];

export default function FeaturesSection() {
    return (
        <section id="features" className="scroll-mt-20 border-t border-slate-200/70 bg-white py-16 sm:py-24">
            <div className="container mx-auto max-w-6xl">
                <div className="mx-auto max-w-2xl text-center">
                    <span className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                        Capabilities
                    </span>
                    <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                        Everything you need to understand documents faster
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                        Designed for speed, clarity, and focus—from secure file ingestion to
                        structured reading.
                    </p>
                </div>

                <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {features.map((feature) => {
                        const Icon = feature.icon;
                        return (
                            <div
                                key={feature.title}
                                className="group rounded-2xl border border-slate-200/80 bg-slate-50/40 p-6 transition-all duration-200 hover:border-rose-200 hover:bg-white hover:shadow-md hover:shadow-slate-900/5"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                                    <Icon className="h-5 w-5" />
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-slate-950">
                                    {feature.title}
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                                    {feature.description}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Use cases strip */}
                <div className="mt-14 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-6 sm:p-8">
                    <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                        <div>
                            <h3 className="text-lg font-bold text-slate-950">
                                Built for every PDF workflow
                            </h3>
                            <p className="text-sm text-slate-600">
                                Consistent structure across technical, business, academic, and personal documents.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {useCases.map((item) => {
                            const Icon = item.icon;
                            return (
                                <div
                                    key={item.label}
                                    className="rounded-xl border border-slate-200/80 bg-white p-4"
                                >
                                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                                        <Icon className="h-4 w-4 text-rose-600" />
                                        <span>{item.label}</span>
                                    </div>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                                        {item.detail}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}

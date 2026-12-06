'use client';

import { useEffect, useMemo, useState } from "react";
import { Card } from "../../ui/card";
import { NavigationControls } from "./navigation-control";
import ProgressBar from "./progress-bar";
import { parseSection } from "@/utils/summary-helper";
import ContentSection from "./content-section";
import { MotionDiv } from "@/components/common/motion-wrapper";
import { BookOpen, Layers } from "lucide-react";
import { cn } from "@/lib/utils";

export function SummaryViewer({
    summary,
    allowFullView = true,
}: {
    summary: string;
    allowFullView?: boolean;
}) {
    const sections = useMemo(() => {
        const parsed = summary
            .split(/\n(?=#+\s)/)
            .map((section) => section.trim())
            .filter(Boolean)
            .map(parseSection)
            .filter((s) => s.title || s.points.length > 0);

        if (parsed.length === 0 && summary.trim()) {
            return [{ title: "Document Summary", points: [summary.trim()] }];
        }
        return parsed;
    }, [summary]);

    const [currentSection, setCurrentSection] = useState(0);
    const [viewMode, setViewMode] = useState<"slides" | "full">("slides");

    const safeIndex = Math.min(currentSection, Math.max(sections.length - 1, 0));

    const handleNext = () => {
        setCurrentSection((prev) => Math.min(prev + 1, sections.length - 1));
    };

    const handlePrevious = () => {
        setCurrentSection((prev) => Math.max(prev - 1, 0));
    };

    useEffect(() => {
        if (viewMode !== "slides") return;
        const onKeyDown = (e: KeyboardEvent) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            if (e.key === "ArrowRight") {
                setCurrentSection((prev) => Math.min(prev + 1, sections.length - 1));
            } else if (e.key === "ArrowLeft") {
                setCurrentSection((prev) => Math.max(prev - 1, 0));
            }
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [sections.length, viewMode]);

    if (sections.length === 0) {
        return (
            <Card className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                <p className="text-sm text-slate-500">No summary content available.</p>
            </Card>
        );
    }

    return (
        <Card className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-0 shadow-xl shadow-slate-900/5">
            {viewMode === "slides" && (
                <ProgressBar
                    sections={sections}
                    currentSection={safeIndex}
                    onSectionSelect={setCurrentSection}
                />
            )}

            {/* Viewer Sub-header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-4 py-2.5 sm:px-6">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <span className="inline-flex h-2 w-2 rounded-full bg-rose-500" />
                    {viewMode === "slides" ? (
                        <span>
                            Section {safeIndex + 1} of {sections.length}
                        </span>
                    ) : (
                        <span>All {sections.length} sections</span>
                    )}
                </div>

                {allowFullView && (
                    <div
                        className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5"
                        role="group"
                        aria-label="Summary view mode"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode("slides")}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                                viewMode === "slides"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:text-slate-950"
                            )}
                        >
                            <Layers className="h-3.5 w-3.5" />
                            <span>Slides</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("full")}
                            className={cn(
                                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                                viewMode === "full"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-600 hover:text-slate-950"
                            )}
                        >
                            <BookOpen className="h-3.5 w-3.5" />
                            <span>Full Read</span>
                        </button>
                    </div>
                )}
            </div>

            {viewMode === "slides" ? (
                <>
                    <div className="min-h-[340px] flex-1 px-4 py-6 sm:px-8 sm:py-8">
                        <MotionDiv
                            key={safeIndex}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                        >
                            <h2 className="mb-5 text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                                {sections[safeIndex]?.title}
                            </h2>
                            <ContentSection
                                title={sections[safeIndex]?.title || ""}
                                points={sections[safeIndex]?.points || []}
                            />
                        </MotionDiv>
                    </div>
                    <NavigationControls
                        currentSection={safeIndex}
                        totalSections={sections.length}
                        onPrevious={handlePrevious}
                        onNext={handleNext}
                        onSectionSelect={setCurrentSection}
                    />
                </>
            ) : (
                <div className="divide-y divide-slate-100 px-4 py-4 sm:px-8 sm:py-6">
                    {sections.map((section, idx) => (
                        <section key={idx} className="py-5 first:pt-1 last:pb-1">
                            <h2 className="mb-4 flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-950 sm:text-xl">
                                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-rose-50 font-mono text-xs font-semibold text-rose-600">
                                    {idx + 1}
                                </span>
                                <span>{section.title}</span>
                            </h2>
                            <ContentSection
                                title={section.title}
                                points={section.points}
                            />
                        </section>
                    ))}
                </div>
            )}
        </Card>
    );
}

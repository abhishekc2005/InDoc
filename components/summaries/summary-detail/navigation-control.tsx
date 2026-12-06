'use client';

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../ui/button";
import { cn } from "@/lib/utils";

export function NavigationControls({
    currentSection,
    totalSections,
    onPrevious,
    onNext,
    onSectionSelect,
}: {
    currentSection: number;
    totalSections: number;
    onPrevious: () => void;
    onNext: () => void;
    onSectionSelect: (index: number) => void;
}) {
    return (
        <div className="border-t border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-xs sm:px-6">
            <div className="flex items-center justify-between gap-3">
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                        if (currentSection > 0) onPrevious();
                    }}
                    disabled={currentSection === 0}
                    aria-label="Previous section"
                    className="h-9 gap-1.5 rounded-lg border-slate-200 px-3 text-slate-700 hover:bg-slate-50 hover:text-slate-950 disabled:opacity-40"
                >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">Previous</span>
                </Button>

                <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalSections }).map((_, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => onSectionSelect(index)}
                            aria-label={`Go to section ${index + 1}`}
                            aria-current={currentSection === index ? "step" : undefined}
                            className={cn(
                                "h-2 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
                                currentSection === index
                                    ? "w-6 bg-rose-600"
                                    : "w-2 bg-slate-200 hover:bg-slate-300"
                            )}
                        />
                    ))}
                </div>

                <Button
                    type="button"
                    size="sm"
                    onClick={onNext}
                    disabled={currentSection >= totalSections - 1}
                    aria-label="Next section"
                    className="h-9 gap-1.5 rounded-lg bg-slate-900 px-3 text-white hover:bg-slate-800 disabled:opacity-40"
                >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}

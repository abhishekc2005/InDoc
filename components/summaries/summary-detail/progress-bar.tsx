import { cn } from "@/lib/utils";

export default function ProgressBar({
    sections,
    currentSection,
    onSectionSelect,
}: {
    sections: Array<{ title: string; points: string[] }>;
    currentSection: number;
    onSectionSelect?: (index: number) => void;
}) {
    return (
        <div className="border-b border-slate-100 bg-white/90 px-4 py-3 backdrop-blur-xs sm:px-6">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Summary sections">
                {sections.map((section, index) => (
                    <button
                        key={index}
                        type="button"
                        onClick={() => onSectionSelect?.(index)}
                        aria-label={`Jump to ${section.title || `section ${index + 1}`}`}
                        className="group relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200/80 transition-colors hover:bg-slate-300/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                    >
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-300",
                                index === currentSection
                                    ? "w-full bg-linear-to-r from-rose-500 to-rose-600"
                                    : index < currentSection
                                      ? "w-full bg-rose-300"
                                      : "w-0 bg-rose-500"
                            )}
                        />
                    </button>
                ))}
            </div>
        </div>
    );
}

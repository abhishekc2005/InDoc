import { Button } from "@/components/ui/button";
import { Calendar, ChevronLeft, Clock, FileText, Sparkles } from "lucide-react";
import Link from "next/link";

export function SummaryHeader({
    title,
    createdAt,
    readingTime,
    wordCount,
}: {
    title: string;
    createdAt: string;
    readingTime: number;
    wordCount?: number;
}) {
    return (
        <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                        <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                        AI Summary
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                        })}
                    </span>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        {readingTime} min read
                    </span>

                    {typeof wordCount === "number" && wordCount > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 font-mono text-xs font-medium text-slate-600">
                            <FileText className="h-3.5 w-3.5 text-slate-400" />
                            {wordCount.toLocaleString()} words
                        </span>
                    )}
                </div>

                <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-9 rounded-lg border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                >
                    <Link href="/dashboard" className="inline-flex items-center gap-1.5">
                        <ChevronLeft className="h-4 w-4" />
                        <span>Back to Dashboard</span>
                    </Link>
                </Button>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl break-words">
                {title}
            </h1>
        </div>
    );
}

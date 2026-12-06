import { ArrowUpRight, Clock, FileText } from "lucide-react";
import { Card } from "../../ui/card";
import DeleteButton from "./delete-button";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { formatFileNameToTitle } from "@/utils/format-utils";
import { MotionDiv } from "@/components/common/motion-wrapper";
import { itemVariants } from "@/utils/constants";
import type { PdfSummary } from "@/lib/summaries";

function cleanSnippet(raw: string): string {
    return raw
        .replace(/^#+\s*/gm, "")
        .replace(/^[-•*]\s*/gm, "")
        .replace(/\s+/g, " ")
        .trim();
}

const StatusBadge = ({ status }: { status: string }) => {
    const isCompleted = status === "completed";
    return (
        <span
            className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
                isCompleted
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-amber-200 bg-amber-50 text-amber-700"
            )}
        >
            <span
                className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isCompleted ? "bg-emerald-500" : "bg-amber-500"
                )}
            />
            {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    );
};

export default function SummaryCard({ summary }: { summary: PdfSummary }) {
    const displayTitle =
        summary.title ||
        (summary.file_name ? formatFileNameToTitle(summary.file_name) : "Untitled Summary");

    const wordCount = summary.summary_text
        ? summary.summary_text.trim().split(/\s+/).length
        : 0;
    const readMins = Math.max(1, Math.ceil(wordCount / 200));

    return (
        <MotionDiv variants={itemVariants} initial="hidden" animate="visible">
            <Card className="group relative flex h-full flex-col justify-between gap-0 overflow-hidden rounded-2xl border border-slate-200/90 bg-white py-0 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md hover:shadow-slate-900/5">
                <div className="absolute right-3 top-3 z-10">
                    <DeleteButton summaryId={summary.id} />
                </div>

                <Link
                    href={`/summaries/${summary.id}`}
                    className="flex h-full flex-col justify-between p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500/40"
                >
                    <div>
                        <div className="flex items-start gap-3 pr-10">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition-colors group-hover:bg-rose-600 group-hover:text-white">
                                <FileText className="h-5 w-5" />
                            </span>

                            <div className="min-w-0 flex-1">
                                <h3
                                    className="truncate text-base font-bold text-slate-950 group-hover:text-rose-600 transition-colors"
                                    title={displayTitle}
                                >
                                    {displayTitle}
                                </h3>
                                <p className="mt-0.5 truncate text-xs text-slate-500">
                                    {summary.file_name || "PDF Document"} ·{" "}
                                    {formatDistanceToNow(new Date(summary.created_at), {
                                        addSuffix: true,
                                    })}
                                </p>
                            </div>
                        </div>

                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-slate-600">
                            {cleanSnippet(summary.summary_text)}
                        </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                        <div className="flex items-center gap-2">
                            <StatusBadge status={summary.status || "completed"} />
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                                <Clock className="h-3 w-3" />
                                {readMins} min
                            </span>
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 transition-colors group-hover:text-rose-600">
                            <span>Open</span>
                            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                    </div>
                </Link>
            </Card>
        </MotionDiv>
    );
}

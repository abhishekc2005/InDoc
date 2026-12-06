'use client';

import { useState } from "react";
import { Check, Copy, ExternalLink, FileText } from "lucide-react";
import { Button } from "../ui/button";
import DownloadSummaryButton from "./summary-detail/download-summary-button";
import { toast } from "sonner";

export default function SourceInfo({
    fileName,
    originalFileUrl,
    title,
    summaryText,
    createdAt,
}: {
    fileName: string;
    originalFileUrl: string;
    title: string;
    summaryText: string;
    createdAt: string;
}) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(summaryText);
            setCopied(true);
            toast.success("Summary copied to clipboard");
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error("Failed to copy summary");
        }
    };

    return (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200/80 bg-white px-4 py-3 shadow-2xs sm:flex-row sm:items-center">
            <div className="flex min-w-0 items-center gap-2.5 text-sm text-slate-600">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                    <FileText className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                        Source Document
                    </p>
                    <p className="truncate font-medium text-slate-800" title={fileName}>
                        {fileName}
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {originalFileUrl && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="h-9 rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                        asChild
                    >
                        <a
                            href={originalFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5"
                        >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Original PDF</span>
                        </a>
                    </Button>
                )}

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCopy}
                    className="h-9 gap-1.5 rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-950"
                >
                    {copied ? (
                        <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            <span>Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="h-3.5 w-3.5" />
                            <span>Copy</span>
                        </>
                    )}
                </Button>

                <DownloadSummaryButton
                    title={title}
                    summaryText={summaryText}
                    fileName={fileName}
                    createdAt={createdAt}
                />
            </div>
        </div>
    );
}

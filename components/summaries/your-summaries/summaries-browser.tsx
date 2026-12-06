'use client';

import { useMemo, useState } from "react";
import { ArrowUpDown, Search, X } from "lucide-react";
import type { PdfSummary } from "@/lib/summaries";
import SummaryCard from "./summay-card";
import EmptySummaryState from "./empty-summary-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function SummariesBrowser({
    summaries,
}: {
    summaries: PdfSummary[];
}) {
    const [query, setQuery] = useState("");
    const [sortBy, setSortBy] = useState<"newest" | "oldest" | "title">("newest");

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        const list = q
            ? summaries.filter((s) => {
                  const title = (s.title || "").toLowerCase();
                  const file = (s.file_name || "").toLowerCase();
                  const text = (s.summary_text || "").toLowerCase();
                  return title.includes(q) || file.includes(q) || text.includes(q);
              })
            : [...summaries];

        list.sort((a, b) => {
            if (sortBy === "title") {
                return (a.title || a.file_name || "").localeCompare(
                    b.title || b.file_name || ""
                );
            }
            const dateA = new Date(a.created_at).getTime();
            const dateB = new Date(b.created_at).getTime();
            return sortBy === "oldest" ? dateA - dateB : dateB - dateA;
        });

        return list;
    }, [summaries, query, sortBy]);

    if (summaries.length === 0) {
        return <EmptySummaryState />;
    }

    return (
        <div className="space-y-5">
            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search summaries by title or file..."
                        aria-label="Search summaries"
                        className="h-10 rounded-xl border-slate-200 bg-white pl-9 pr-8 text-sm shadow-2xs"
                    />
                    {query && (
                        <button
                            type="button"
                            onClick={() => setQuery("")}
                            aria-label="Clear search"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>
                    )}
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                    <span className="text-xs font-medium text-slate-500">
                        {filtered.length} {filtered.length === 1 ? "summary" : "summaries"}
                    </span>
                    <div className="relative flex items-center">
                        <ArrowUpDown className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                        <select
                            value={sortBy}
                            onChange={(e) =>
                                setSortBy(e.target.value as "newest" | "oldest" | "title")
                            }
                            aria-label="Sort summaries"
                            className="h-9 rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs font-medium text-slate-700 shadow-2xs focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20"
                        >
                            <option value="newest">Newest first</option>
                            <option value="oldest">Oldest first</option>
                            <option value="title">Title (A–Z)</option>
                        </select>
                    </div>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                        No summaries match &ldquo;{query}&rdquo;
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Try a different title, filename, or keyword.
                    </p>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setQuery("")}
                        className="mt-4 rounded-lg"
                    >
                        Clear search
                    </Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {filtered.map((summary) => (
                        <SummaryCard key={summary.id} summary={summary} />
                    ))}
                </div>
            )}
        </div>
    );
}

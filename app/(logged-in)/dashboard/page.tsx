import SummariesBrowser from "@/components/summaries/your-summaries/summaries-browser";
import { Button } from "@/components/ui/button";
import { getSummaries } from "@/lib/summaries";
import { getPriceIdforActiveUser, hasReachedUploadLimit } from "@/lib/user";
import { pricing_plans } from "@/utils/constants";
import { currentUser } from "@clerk/nextjs/server";
import {
    AlertTriangle,
    ArrowRight,
    BookOpen,
    Crown,
    FileText,
    Plus,
    Upload,
} from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
    const user = await currentUser();
    if (!user?.id) return redirect("/sign-in");

    const userId = user.id;
    const email = user.emailAddresses?.[0]?.emailAddress;
    const firstName = user.firstName || "there";

    const [summaries, limitInfo, priceId] = await Promise.all([
        getSummaries(userId),
        hasReachedUploadLimit(userId, email),
        email ? getPriceIdforActiveUser(email) : Promise.resolve(null),
    ]);

    const { hasReachedLimit, uploadLimit, uploadCount } = limitInfo;
    const activePlan =
        pricing_plans.find((p) => p.priceId === priceId || p.id === priceId)?.name ??
        "Active";

    const totalWords = summaries.reduce((acc, item) => {
        const words = item.summary_text
            ? item.summary_text.trim().split(/\s+/).length
            : 0;
        return acc + words;
    }, 0);

    const usagePercent = Math.min(
        100,
        Math.round((Number(uploadCount) / Math.max(uploadLimit, 1)) * 100)
    );

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                        Workspace Overview
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                        Welcome back, {firstName}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Manage your AI-generated PDF summaries and upload new documents.
                    </p>
                </div>

                {!hasReachedLimit ? (
                    <Button
                        asChild
                        className="h-10 shrink-0 rounded-xl bg-rose-600 px-5 text-sm font-semibold text-white shadow-xs shadow-rose-500/20 hover:bg-rose-700"
                    >
                        <Link href="/upload" className="inline-flex items-center gap-2">
                            <Plus className="h-4 w-4" />
                            <span>New Summary</span>
                        </Link>
                    </Button>
                ) : (
                    <Button
                        asChild
                        variant="outline"
                        className="h-10 shrink-0 rounded-xl border-rose-200 bg-rose-50 px-5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                    >
                        <Link href="/#pricing" className="inline-flex items-center gap-2">
                            <span>Upgrade Plan</span>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </Button>
                )}
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                        <span>Total Summaries</span>
                        <FileText className="h-4 w-4 text-rose-500" />
                    </div>
                    <p className="mt-2.5 text-2xl font-bold text-slate-950">
                        {summaries.length}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Saved in your workspace
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                        <span>Current Plan</span>
                        <Crown className="h-4 w-4 text-amber-500" />
                    </div>
                    <p className="mt-2.5 text-2xl font-bold text-slate-950">
                        {activePlan}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Active Stripe subscription
                    </p>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                        <span>Upload Usage</span>
                        <Upload className="h-4 w-4 text-slate-400" />
                    </div>
                    <p className="mt-2.5 font-mono text-2xl font-bold text-slate-950">
                        {uploadCount} <span className="text-sm font-normal text-slate-400">/ {uploadLimit}</span>
                    </p>
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                            className="h-full rounded-full bg-rose-600 transition-all"
                            style={{ width: `${usagePercent}%` }}
                        />
                    </div>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs">
                    <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                        <span>Summary Words</span>
                        <BookOpen className="h-4 w-4 text-emerald-600" />
                    </div>
                    <p className="mt-2.5 font-mono text-2xl font-bold text-slate-950">
                        {totalWords.toLocaleString()}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        ~{Math.max(1, Math.ceil(totalWords / 200))} min total read
                    </p>
                </div>
            </div>

            {/* Limit Banner */}
            {hasReachedLimit && (
                <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-rose-900 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                        <div className="text-sm">
                            <p className="font-semibold">Upload limit reached</p>
                            <p className="text-rose-800">
                                You have used {uploadCount} of {uploadLimit} uploads on the{" "}
                                {activePlan} plan. Upgrade to Pro for expanded upload capacity.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/#pricing"
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                        <span>View Plans</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            )}

            {/* Summaries Library */}
            <section aria-label="Your summaries" className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold tracking-tight text-slate-950">
                        Your Summaries
                    </h2>
                </div>
                <SummariesBrowser summaries={summaries} />
            </section>
        </div>
    );
}

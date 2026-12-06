import UploadForm from "@/components/upload/upload-form";
import UploadHeader from "@/components/upload/upload-header";
import UploadLimitDisplay from "@/components/upload/upload-limit-display";
import { hasReachedUploadLimit } from "@/lib/user";
import { currentUser } from "@clerk/nextjs/server";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";

export default async function Page() {
    const user = await currentUser();

    if (!user?.id) {
        redirect("/sign-in");
    }

    const userId = user.id;
    const email = user.emailAddresses?.[0]?.emailAddress;

    const { hasReachedLimit } = await hasReachedUploadLimit(userId, email);

    if (hasReachedLimit) {
        redirect("/dashboard");
    }

    return (
        <div className="space-y-8">
            <UploadHeader />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <UploadForm />
                </div>

                <div className="space-y-5 lg:col-span-5">
                    <UploadLimitDisplay />

                    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                        <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                            <ShieldCheck className="h-4 w-4 text-rose-600" />
                            <span>Document Guidelines</span>
                        </div>
                        <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-600">
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                <span>Standard text-based PDFs up to 32MB work best.</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                <span>
                                    Summaries automatically organize key details, highlights,
                                    terms, and takeaways.
                                </span>
                            </li>
                            <li className="flex items-start gap-2">
                                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                <span>
                                    All saved summaries stay private in your personal dashboard.
                                </span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

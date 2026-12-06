import BgGradient from '@/components/common/bg-gradient';
import { SignIn } from '@clerk/nextjs';
import { CheckCircle2, FileText } from 'lucide-react';

export default function Page() {
    return (
        <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-grid-pattern py-12 sm:py-16">
            <BgGradient className="opacity-50" />

            <div className="container mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 lg:grid-cols-12">
                <div className="hidden space-y-6 lg:col-span-5 lg:block">
                    <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 shadow-2xs">
                        <FileText className="h-3.5 w-3.5 text-rose-500" />
                        <span>InDoc Workspace</span>
                    </div>

                    <h1 className="text-3xl font-extrabold tracking-tight text-slate-950">
                        Welcome back to your document workspace
                    </h1>
                    <p className="text-sm leading-relaxed text-slate-600">
                        Sign in to access your saved PDF summaries, upload new documents, and
                        export structured insights.
                    </p>

                    <ul className="space-y-3 text-sm text-slate-700">
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Instant access to your personal summary library</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Interactive slide-by-slide and full-read views</span>
                        </li>
                        <li className="flex items-center gap-2.5">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Secure authentication powered by Clerk</span>
                        </li>
                    </ul>
                </div>

                <div className="flex justify-center lg:col-span-7 lg:justify-end">
                    <SignIn
                        appearance={{
                            variables: {
                                colorPrimary: '#e11d48',
                                borderRadius: '0.75rem',
                            },
                            elements: {
                                rootBox: 'w-full max-w-md',
                                card: 'shadow-xl border border-slate-200/90 rounded-2xl',
                                headerTitle: 'text-slate-950 font-bold',
                                formButtonPrimary:
                                    'bg-rose-600 hover:bg-rose-700 text-sm font-semibold shadow-xs',
                            },
                        }}
                    />
                </div>
            </div>
        </section>
    );
}

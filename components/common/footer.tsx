import Link from "next/link";
import { FileText } from "lucide-react";

export default function Footer() {
    return (
        <footer className="border-t border-slate-200/80 bg-slate-50/70">
            <div className="container mx-auto py-12 lg:py-14">
                <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
                    <div className="md:col-span-2">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                        >
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-br from-rose-600 to-rose-500 text-white shadow-xs">
                                <FileText className="h-4 w-4" />
                            </span>
                            <span className="text-base font-bold tracking-tight text-slate-950">
                                InDoc
                            </span>
                        </Link>
                        <p className="mt-3 max-w-sm text-sm leading-relaxed text-slate-600">
                            AI-powered document intelligence that transforms lengthy PDFs into
                            clear, structured, easy-to-navigate summaries in seconds.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                            Product
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                            <li>
                                <Link href="/#features" className="transition-colors hover:text-slate-950">
                                    Features
                                </Link>
                            </li>
                            <li>
                                <Link href="/#how-it-works" className="transition-colors hover:text-slate-950">
                                    How It Works
                                </Link>
                            </li>
                            <li>
                                <Link href="/#pricing" className="transition-colors hover:text-slate-950">
                                    Pricing
                                </Link>
                            </li>
                            <li>
                                <Link href="/#faq" className="transition-colors hover:text-slate-950">
                                    FAQ
                                </Link>
                            </li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-900">
                            Workspace
                        </h3>
                        <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
                            <li>
                                <Link href="/dashboard" className="transition-colors hover:text-slate-950">
                                    Dashboard
                                </Link>
                            </li>
                            <li>
                                <Link href="/upload" className="transition-colors hover:text-slate-950">
                                    Upload PDF
                                </Link>
                            </li>
                            <li>
                                <Link href="/sign-in" className="transition-colors hover:text-slate-950">
                                    Sign in
                                </Link>
                            </li>
                            <li>
                                <Link href="/sign-up" className="transition-colors hover:text-slate-950">
                                    Create account
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-slate-200/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>© {new Date().getFullYear()} InDoc. All rights reserved.</p>
                    <p>Built for fast, structured PDF comprehension.</p>
                </div>
            </div>
        </footer>
    );
}

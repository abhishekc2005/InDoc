'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreditCard, FileText, LayoutDashboard, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
    {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "Upload PDF",
        href: "/upload",
        icon: Upload,
    },
    {
        label: "Pricing & Plans",
        href: "/#pricing",
        icon: CreditCard,
    },
];

export default function WorkspaceShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="min-h-[calc(100vh-4rem)] bg-slate-50/60">
            {/* Mobile/Tablet Workspace Sub-nav */}
            <div className="border-b border-slate-200/80 bg-white lg:hidden">
                <div className="container mx-auto flex items-center gap-1.5 overflow-x-auto py-2.5 scrollbar-hide">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active =
                            item.href !== "/#pricing" &&
                            (pathname === item.href || pathname.startsWith(`${item.href}/`));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={cn(
                                    "inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors",
                                    active
                                        ? "bg-rose-50 text-rose-600"
                                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                                )}
                            >
                                <Icon className="h-3.5 w-3.5" />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>

            <div className="container mx-auto flex gap-8 py-6 sm:py-8">
                {/* Desktop Sidebar */}
                <aside
                    aria-label="Workspace navigation"
                    className="hidden w-56 shrink-0 lg:block"
                >
                    <div className="sticky top-24 flex flex-col gap-6">
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-3 shadow-2xs">
                            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                Workspace
                            </p>
                            <nav className="flex flex-col gap-1">
                                {navItems.map((item) => {
                                    const Icon = item.icon;
                                    const active =
                                        item.href !== "/#pricing" &&
                                        (pathname === item.href ||
                                            pathname.startsWith(`${item.href}/`));
                                    return (
                                        <Link
                                            key={item.href}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40",
                                                active
                                                    ? "bg-rose-50 text-rose-700"
                                                    : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-950"
                                            )}
                                        >
                                            <Icon
                                                className={cn(
                                                    "h-4 w-4",
                                                    active ? "text-rose-600" : "text-slate-400"
                                                )}
                                            />
                                            <span>{item.label}</span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>

                        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
                            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                                <FileText className="h-4 w-4 text-rose-600" />
                                <span>Quick Tip</span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                Use the <span className="font-medium text-slate-700">← / →</span>{" "}
                                arrow keys inside any summary to flip through sections.
                            </p>
                        </div>
                    </div>
                </aside>

                {/* Main Workspace Content */}
                <div className="min-w-0 flex-1">{children}</div>
            </div>
        </div>
    );
}

'use client';

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { ArrowRight, FileText, Menu, Sparkles, Upload, X } from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";
import NavLink from "./nav-link";
import PlanBadge from "./plan-badge";
import { Button } from "../ui/button";

export default function Header() {
    const { isSignedIn, isLoaded } = useUser();
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        setMobileOpen(false);
    }, [pathname]);

    useEffect(() => {
        if (!mobileOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setMobileOpen(false);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileOpen]);

    return (
        <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
            <nav
                aria-label="Main navigation"
                className="container mx-auto flex h-16 items-center justify-between gap-4"
            >
                {/* Brand */}
                <Link
                    href="/"
                    className="group flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500/40"
                >
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-rose-600 to-rose-500 text-white shadow-sm shadow-rose-500/20 transition-transform duration-200 group-hover:scale-105">
                        <FileText className="h-4 w-4" />
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="text-lg font-bold tracking-tight text-slate-950">
                            InDoc
                        </span>
                        <span className="hidden rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-rose-600 sm:inline-flex">
                            AI
                        </span>
                    </span>
                </Link>

                {/* Desktop Center Navigation */}
                <div className="hidden items-center gap-1 md:flex">
                    <NavLink href="/#features">Features</NavLink>
                    <NavLink href="/#how-it-works">How It Works</NavLink>
                    <NavLink href="/#pricing">Pricing</NavLink>
                    <NavLink href="/#faq">FAQ</NavLink>
                    {isSignedIn && (
                        <>
                            <span className="mx-1 h-4 w-px bg-slate-200" aria-hidden="true" />
                            <NavLink href="/dashboard">Dashboard</NavLink>
                        </>
                    )}
                </div>

                {/* Desktop Right Actions */}
                <div className="hidden items-center gap-2.5 md:flex">
                    {!isLoaded ? (
                        <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
                    ) : isSignedIn ? (
                        <>
                            <PlanBadge />
                            <Button
                                asChild
                                size="sm"
                                className="h-9 rounded-lg bg-slate-900 px-3.5 text-white shadow-xs transition-all hover:bg-slate-800"
                            >
                                <Link href="/upload" className="flex items-center gap-1.5">
                                    <Upload className="h-3.5 w-3.5" />
                                    <span>Upload PDF</span>
                                </Link>
                            </Button>
                            <div className="ml-1 flex items-center">
                                <UserButton
                                    appearance={{
                                        elements: {
                                            avatarBox: "h-8 w-8 ring-2 ring-slate-200/80",
                                        },
                                    }}
                                />
                            </div>
                        </>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                size="sm"
                                className="h-9 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                            >
                                <Link href="/sign-in">Sign in</Link>
                            </Button>
                            <Button
                                asChild
                                size="sm"
                                className="h-9 rounded-lg bg-rose-600 px-4 text-white shadow-xs shadow-rose-500/20 transition-all hover:bg-rose-700"
                            >
                                <Link href="/sign-up" className="flex items-center gap-1.5">
                                    <Sparkles className="h-3.5 w-3.5" />
                                    <span>Get Started</span>
                                </Link>
                            </Button>
                        </>
                    )}
                </div>

                {/* Mobile Controls */}
                <div className="flex items-center gap-2 md:hidden">
                    {isSignedIn && (
                        <UserButton
                            appearance={{
                                elements: {
                                    avatarBox: "h-8 w-8 ring-1 ring-slate-200",
                                },
                            }}
                        />
                    )}
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
                        aria-expanded={mobileOpen}
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="h-9 w-9 rounded-lg text-slate-700 hover:bg-slate-100"
                    >
                        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                    </Button>
                </div>
            </nav>

            {/* Mobile Drawer */}
            {mobileOpen && (
                <div className="border-t border-slate-200/80 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
                    <div className="flex flex-col gap-1">
                        <NavLink href="/#features" onClick={() => setMobileOpen(false)}>
                            Features
                        </NavLink>
                        <NavLink href="/#how-it-works" onClick={() => setMobileOpen(false)}>
                            How It Works
                        </NavLink>
                        <NavLink href="/#pricing" onClick={() => setMobileOpen(false)}>
                            Pricing
                        </NavLink>
                        <NavLink href="/#faq" onClick={() => setMobileOpen(false)}>
                            FAQ
                        </NavLink>
                        {isSignedIn && (
                            <NavLink href="/dashboard" onClick={() => setMobileOpen(false)}>
                                Dashboard
                            </NavLink>
                        )}
                    </div>

                    <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                        {isSignedIn ? (
                            <>
                                <div className="flex items-center justify-between px-1">
                                    <span className="text-xs font-medium text-slate-500">
                                        Current Plan
                                    </span>
                                    <PlanBadge />
                                </div>
                                <Button
                                    asChild
                                    className="w-full rounded-lg bg-slate-900 text-white hover:bg-slate-800"
                                >
                                    <Link
                                        href="/upload"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex items-center justify-center gap-2"
                                    >
                                        <Upload className="h-4 w-4" />
                                        <span>Upload PDF</span>
                                    </Link>
                                </Button>
                            </>
                        ) : (
                            <div className="grid grid-cols-2 gap-2">
                                <Button asChild variant="outline" className="w-full rounded-lg">
                                    <Link href="/sign-in" onClick={() => setMobileOpen(false)}>
                                        Sign in
                                    </Link>
                                </Button>
                                <Button
                                    asChild
                                    className="w-full rounded-lg bg-rose-600 text-white hover:bg-rose-700"
                                >
                                    <Link
                                        href="/sign-up"
                                        onClick={() => setMobileOpen(false)}
                                        className="flex items-center justify-center gap-1"
                                    >
                                        <span>Get Started</span>
                                        <ArrowRight className="h-3.5 w-3.5" />
                                    </Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}

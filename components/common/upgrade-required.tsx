'use client';

import { ArrowRight, CheckCircle2, Crown, Sparkles } from 'lucide-react';
import BgGradient from './bg-gradient';
import { Button } from '@/components/ui/button';
import { MotionDiv } from './motion-wrapper';
import { containerVariants, itemVariants } from '@/utils/constants';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

export default function UpgradeRequired() {
    const { isSignedIn } = useUser();

    return (
        <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center bg-slate-50/70 py-16">
            <BgGradient className="opacity-50" />
            <MotionDiv
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="container mx-auto max-w-xl"
            >
                <div className="rounded-3xl border border-slate-200/90 bg-white p-8 text-center shadow-xl shadow-slate-900/5 sm:p-10">
                    <MotionDiv variants={itemVariants} className="flex justify-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-100 bg-rose-50 text-rose-600">
                            <Crown className="h-6 w-6" />
                        </span>
                    </MotionDiv>

                    <MotionDiv variants={itemVariants} className="mt-4">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-rose-700">
                            <Sparkles className="h-3 w-3" />
                            <span>Subscription Required</span>
                        </span>
                    </MotionDiv>

                    <MotionDiv variants={itemVariants}>
                        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                            {isSignedIn
                                ? 'Unlock your InDoc workspace'
                                : 'Sign in to access InDoc'}
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                            {isSignedIn
                                ? 'Choose the Basic or Pro plan to upload PDFs, generate structured AI summaries, and save them to your dashboard.'
                                : 'Please sign in to your account and choose a plan to access PDF summarization.'}
                        </p>
                    </MotionDiv>

                    <MotionDiv
                        variants={itemVariants}
                        className="mt-6 space-y-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-left text-xs text-slate-700 sm:text-sm"
                    >
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Upload PDFs up to 32MB with LangChain parsing</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>Interactive slide &amp; full-read summary viewer</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            <span>One-click clipboard copy &amp; file download</span>
                        </div>
                    </MotionDiv>

                    <MotionDiv variants={itemVariants} className="mt-7">
                        <Button
                            asChild
                            size="lg"
                            className="h-11 w-full rounded-xl bg-rose-600 text-sm font-semibold text-white shadow-sm shadow-rose-500/20 hover:bg-rose-700"
                        >
                            <Link
                                href={isSignedIn ? '/#pricing' : '/sign-in'}
                                className="inline-flex items-center justify-center gap-2"
                            >
                                <span>
                                    {isSignedIn ? 'View Pricing Plans' : 'Sign In to Continue'}
                                </span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </MotionDiv>
                </div>
            </MotionDiv>
        </div>
    );
}

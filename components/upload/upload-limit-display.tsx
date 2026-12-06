'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Crown, Upload, AlertTriangle, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@clerk/nextjs';
import { pricing_plans } from '@/utils/constants';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const UploadLimitSkeleton = ({ className }: { className?: string }) => {
    return (
        <Card className={cn("w-full rounded-2xl border border-slate-200/90 bg-white shadow-2xs", className)}>
            <CardHeader className="pb-3">
                <div className="h-5 w-32 animate-pulse rounded bg-slate-200" />
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                    <div className="h-6 w-20 animate-pulse rounded-full bg-slate-100" />
                </div>
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="h-4 w-24 animate-pulse rounded bg-slate-100" />
                        <div className="h-4 w-14 animate-pulse rounded bg-slate-100" />
                    </div>
                    <div className="h-2 w-full animate-pulse rounded-full bg-slate-100" />
                </div>
            </CardContent>
        </Card>
    );
};

interface UploadLimitDisplayProps {
    className?: string;
}

interface LimitInfo {
    hasReachedLimit: boolean;
    uploadLimit: number;
    uploadCount: number;
}

export default function UploadLimitDisplay({ className }: UploadLimitDisplayProps) {
    const { user, isLoaded } = useUser();
    const [limitInfo, setLimitInfo] = useState<LimitInfo | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [planName, setPlanName] = useState('Basic Plan');

    useEffect(() => {
        async function fetchLimitInfo() {
            if (!isLoaded || !user?.id) {
                setIsLoading(false);
                return;
            }

            try {
                const limitResponse = await fetch('/api/upload-limit', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (limitResponse.ok) {
                    const limitData = await limitResponse.json();
                    setLimitInfo(limitData);
                }

                const email = user.emailAddresses?.[0]?.emailAddress;
                if (email) {
                    const planResponse = await fetch('/api/user/plan', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({ email }),
                    });

                    if (planResponse.ok) {
                        const { priceId } = await planResponse.json();
                        const plan = pricing_plans.find(
                            (p) => p.priceId === priceId || p.id === priceId
                        );
                        setPlanName(plan ? `${plan.name} Plan` : 'Basic Plan');
                    }
                }
            } catch (error) {
                console.error('Failed to fetch upload limit:', error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchLimitInfo();
    }, [user, isLoaded]);

    if (!isLoaded || !user?.id) return null;

    if (isLoading || !limitInfo) {
        return <UploadLimitSkeleton className={className} />;
    }

    const hasReachedLimit = limitInfo.hasReachedLimit;
    const usagePercent = Math.min(
        100,
        Math.round(
            (Number(limitInfo.uploadCount) / Math.max(limitInfo.uploadLimit, 1)) * 100
        )
    );

    return (
        <Card
            className={cn(
                "w-full rounded-2xl border border-slate-200/90 bg-white shadow-2xs",
                className
            )}
        >
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center gap-2 text-base font-bold text-slate-950">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
                        <Upload className="h-4 w-4" />
                    </span>
                    <span>Upload Status</span>
                </CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Current Plan</span>
                    <Badge
                        variant="secondary"
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800"
                    >
                        <Crown className="h-3 w-3 text-amber-600" />
                        {planName}
                    </Badge>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-600">Uploads Used</span>
                        <span className="font-mono font-semibold text-slate-900">
                            {limitInfo.uploadCount} / {limitInfo.uploadLimit}
                        </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                            className={cn(
                                "h-full rounded-full transition-all duration-300",
                                hasReachedLimit ? "bg-rose-600" : "bg-emerald-500"
                            )}
                            style={{ width: `${usagePercent}%` }}
                        />
                    </div>
                </div>

                {hasReachedLimit && (
                    <div className="space-y-3 pt-1">
                        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
                            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                            <span>
                                You&apos;ve reached your upload limit. Upgrade to Pro to
                                continue summarizing PDFs.
                            </span>
                        </div>
                        <Button
                            asChild
                            className="w-full rounded-xl bg-rose-600 text-white hover:bg-rose-700"
                        >
                            <Link href="/#pricing" className="inline-flex items-center gap-1.5">
                                <span>Upgrade Plan</span>
                                <ArrowRight className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

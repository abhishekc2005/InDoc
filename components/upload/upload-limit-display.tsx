'use client'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Crown, Upload, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import { pricing_plans } from '@/utils/constants'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { MotionDiv } from '@/components/common/motion-wrapper'
import { itemVariants } from '@/utils/constants'

// Skeleton component
const UploadLimitSkeleton = ({ className }: { className?: string }) => {
    return (
        <MotionDiv
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            className={cn("w-full max-w-xl", className)}
        >
            <Card className="shadow-lg border-2 border-gray-200/50">
                <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-24 h-5 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="w-20 h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-16 h-6 bg-gray-200 rounded-full animate-pulse"></div>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="w-12 h-4 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                </CardContent>
            </Card>
        </MotionDiv>
    )
}

interface UploadLimitDisplayProps {
    className?: string
}

interface LimitInfo {
    hasReachedLimit: boolean
    uploadLimit: number
    uploadCount: number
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
                // Fetch upload limit info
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

                // Fetch plan info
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
                        const plan = pricing_plans.find((p) => p.priceId === priceId || p.id === priceId);
                        if (plan) {
                            setPlanName(plan.name);
                        } else {
                            setPlanName('Basic Plan');
                        }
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

    return (
        <MotionDiv
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            whileHover={{ scale: 1.02, y: -2 }}
            transition={{ duration: 0.2 }}
        >
            <Card className={cn("w-full max-w-3xl shadow-lg border-2 border-gray-200/50 hover:border-rose-200 transition-all duration-300", className)}>
                <CardHeader className="pb-3">
                    <MotionDiv
                        variants={itemVariants}
                        className="flex items-center gap-2"
                    >
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Upload className="w-5 h-5 text-rose-500" />
                            Upload Status
                        </CardTitle>
                    </MotionDiv>
                </CardHeader>
                <CardContent className="space-y-4">
                    <MotionDiv
                        variants={itemVariants}
                        className="flex items-center justify-between"
                    >
                        <span className="text-sm text-gray-600">Current Plan:</span>
                        <Badge variant="secondary" className="flex items-center gap-1">
                            <Crown className="w-3 h-3" />
                            {planName}
                        </Badge>
                    </MotionDiv>

                    <MotionDiv
                        variants={itemVariants}
                        className="flex items-center justify-between"
                    >
                        <span className="text-sm text-gray-600">Uploads Used:</span>
                        <span className="font-medium">
                            {limitInfo.uploadCount} / {limitInfo.uploadLimit}
                        </span>
                    </MotionDiv>

                    {hasReachedLimit && (
                        <MotionDiv
                            variants={itemVariants}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg"
                        >
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <div className="text-sm text-red-800">
                                You've reached your upload limit for this month.
                            </div>
                        </MotionDiv>
                    )}

                    {hasReachedLimit && (
                        <MotionDiv
                            variants={itemVariants}
                            whileHover={{ scale: 1.05, y: -2 }}
                            whileTap={{ scale: 0.95 }}
                        >
                            <Link href="/#pricing">
                                <Button className="w-full bg-gradient-to-r from-rose-500 to-rose-700 hover:from-rose-600 hover:to-rose-800 transition-all duration-300">
                                    Upgrade Plan
                                </Button>
                            </Link>
                        </MotionDiv>
                    )}
                </CardContent>
            </Card>
        </MotionDiv>
    )
}

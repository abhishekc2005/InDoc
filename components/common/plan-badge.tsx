'use client';

import { Crown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@clerk/nextjs';
import { pricing_plans } from '@/utils/constants';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function PlanBadge() {
    const { user, isLoaded } = useUser();
    const [planName, setPlanName] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        async function fetchUserPlan() {
            if (!isLoaded || !user?.emailAddresses?.[0]?.emailAddress) {
                setIsLoading(false);
                return;
            }

            try {
                const email = user.emailAddresses[0].emailAddress;

                const response = await fetch('/api/user/plan', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ email }),
                });

                if (response.ok) {
                    const { priceId } = await response.json();
                    const plan = pricing_plans.find(
                        (p) => p.priceId === priceId || p.id === priceId
                    );
                    setPlanName(plan ? plan.name : null);
                }
            } catch (error) {
                console.error('Failed to fetch user plan:', error);
            } finally {
                setIsLoading(false);
            }
        }

        fetchUserPlan();
    }, [user, isLoaded]);

    if (!isLoaded || !user?.id || isLoading) return null;

    const isPro = planName === 'Pro';
    const hasPlan = Boolean(planName);

    return (
        <Link
            href={hasPlan ? '/dashboard' : '/#pricing'}
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors',
                isPro
                    ? 'border-amber-300/80 bg-amber-50 text-amber-800 hover:bg-amber-100/70'
                    : hasPlan
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100/70'
                      : 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100/70'
            )}
        >
            <Crown
                className={cn(
                    'h-3 w-3',
                    isPro
                        ? 'text-amber-600'
                        : hasPlan
                          ? 'text-emerald-600'
                          : 'text-rose-600'
                )}
            />
            <span>{planName ? `${planName} Plan` : 'Buy a plan'}</span>
        </Link>
    );
}

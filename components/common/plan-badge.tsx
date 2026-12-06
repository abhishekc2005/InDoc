

'use client'

import { Badge } from '@/components/ui/badge'
import { Crown } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUser } from '@clerk/nextjs'
import { pricing_plans } from '@/utils/constants'
import { useEffect, useState } from 'react'

export default function PlanBadge() {
    const { user, isLoaded } = useUser();
    const [planName, setPlanName] = useState('Buy a plan');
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
                    const plan = pricing_plans.find((p) => p.priceId === priceId || p.id === priceId);
                    if (plan) {
                        setPlanName(plan.name);
                    }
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

    return (
        <Badge
            variant="outline"
            className={cn(
                'ml-2 bg-linear-to-r from-amber-100 to-amber-200 border-amber-300 hidden lg:flex flex-row items-center'
            )}
        >
            <Crown
                className={cn(
                    'w-3 h-3 mr-1 text-amber-600'
                )}
            />
            {planName}
        </Badge>
    )
}

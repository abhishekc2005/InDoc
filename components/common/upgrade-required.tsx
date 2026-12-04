'use client'

import { ArrowRight, Sparkles } from 'lucide-react';
import BgGradient from './bg-gradient';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { MotionDiv, MotionH1, MotionP } from './motion-wrapper';
import { containerVariants, itemVariants } from '@/utils/constants';
import { delay } from 'motion/react';
import { useUser } from '@clerk/nextjs';

export default function UpgradeRequired() {
    const { isSignedIn } = useUser();

    const handleUpgradeClick = () => {
        if (!isSignedIn) {
            // Redirect to sign-in if not signed in
            window.location.href = '/sign-in';
            return;
        }
        // If signed in, go to pricing section
        window.location.href = '/#pricing';
    };

    return (
        <div className="relative min-h-[50vh]">
            <BgGradient className="from-rose-100 via-rose-50 to-white" />
            <MotionDiv
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="container px-8 py-16">
                <div className="flex flex-col items-center justify-center gap-8 text-center max-w-2xl mx-auto">
                    <MotionDiv
                        variants={itemVariants}
                        className="flex items-center gap-2 text-rose-500">
                        <Sparkles className="w-6 h-6" />
                        <span className="text-sm font-medium uppercase tracking-wider">
                            Premium Feature
                        </span>
                    </MotionDiv>

                    <MotionH1
                        variants={itemVariants}
                        className='text-4xl font-bold tracking-tight bg-linear-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent'>
                        {isSignedIn ? 'Subscription Required' : 'Sign In Required'}
                    </MotionH1>

                    <MotionP
                        variants={itemVariants}
                        className='text-lg leading-8 text-gray-600 border-2 border-rose-200 bg-white/50 backdrop-blur-sm rounded-lg p-6'>
                        {isSignedIn
                            ? 'You need to upgrade to the Basic Plan or the Pro Plan to access this feature 💖'
                            : 'Please sign in to your account and upgrade to access this premium feature 💖'
                        }
                    </MotionP>

                    <MotionDiv
                        variants={itemVariants}
                        whileHover={{ scale: 1.05, y: -2 }}
                    >
                        <Button
                            onClick={handleUpgradeClick}
                            className='bg-gradient-to-r from-rose-500 to-rose-700 hover:from-rose-600 hover:to-rose-800 text-white'>
                            {isSignedIn ? 'View Pricing Plans' : 'Sign In to Continue'}
                            <ArrowRight className='w-4 h-4 ml-2' />
                        </Button>
                    </MotionDiv>
                </div>
            </MotionDiv>
        </div>

    )
}
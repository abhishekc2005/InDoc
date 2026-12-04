'use client'
import React, { useEffect } from 'react';
import Lenis from '@studio-freight/lenis';

const SmoothScrollComponent: React.FC = () => {
    useEffect(() => {
        const lenis = new Lenis({
            duration: 1.2,
            easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            touchMultiplier: 2,
            infinite: false,
        });

        const raf = (time: number) => {
            lenis.raf(time);
            requestAnimationFrame(raf);
        };

        requestAnimationFrame(raf);

        return () => {
            lenis.destroy();
        };
    }, []); // Empty dependency array ensures it only runs once on mount

    return (
        <div>
            {/* Add your content here */}
            {/* <LoadingSpinner /> Optional: Show a loading spinner if needed */}
        </div>
    );
};

export default SmoothScrollComponent;
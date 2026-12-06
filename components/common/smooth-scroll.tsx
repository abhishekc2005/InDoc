'use client';

import { useEffect } from 'react';

/**
 * Provides smooth same-page anchor scrolling while keeping native browser
 * wheel, trackpad, and touch scrolling untouched (no JS scroll hijacking).
 */
const SmoothScrollComponent: React.FC = () => {
    useEffect(() => {
        if (typeof window === 'undefined') return;

        const handleAnchorClick = (e: MouseEvent) => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
                return;
            }

            const target = (e.target as HTMLElement | null)?.closest('a[href]');
            if (!target) return;

            const href = target.getAttribute('href');
            if (!href) return;

            let url: URL;
            try {
                url = new URL(href, window.location.href);
            } catch {
                return;
            }

            if (
                url.origin !== window.location.origin ||
                url.pathname !== window.location.pathname ||
                !url.hash
            ) {
                return;
            }

            const id = decodeURIComponent(url.hash.slice(1));
            const section = document.getElementById(id);
            if (!section) return;

            e.preventDefault();
            const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            section.scrollIntoView({
                behavior: prefersReduced ? 'auto' : 'smooth',
                block: 'start',
            });
            window.history.pushState(null, '', url.hash);
        };

        document.addEventListener('click', handleAnchorClick);
        return () => document.removeEventListener('click', handleAnchorClick);
    }, []);

    return null;
};

export default SmoothScrollComponent;

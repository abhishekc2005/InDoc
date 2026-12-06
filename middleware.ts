import { clerkMiddleware } from '@clerk/nextjs/server';

export default clerkMiddleware({
  frontendApiProxy: {
    enabled: (url) => {
      const isProdKey = (process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY || '').startsWith('pk_live_');
      const hasExplicitProxy = Boolean(process.env.NEXT_PUBLIC_CLERK_PROXY_URL);
      return hasExplicitProxy || (isProdKey && url.hostname.endsWith('.vercel.app'));
    },
  },
});

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes and Clerk Frontend API proxy routes (including .js/.css assets)
    '/(api|trpc)(.*)',
    '/__clerk(.*)',
  ],
};

import { hasReachedUploadLimit } from '@/lib/user';
import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        // Get the current user from Clerk
        const user = await currentUser();

        if (!user?.id) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const limitInfo = await hasReachedUploadLimit(user.id, user.emailAddresses?.[0]?.emailAddress);

        return NextResponse.json(limitInfo);
    } catch (error) {
        console.error('Failed to get upload limit:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

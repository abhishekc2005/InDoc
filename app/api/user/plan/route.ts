import { getPriceIdforActiveUser } from '@/lib/user';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
    try {
        const { email } = await request.json();

        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        const priceId = await getPriceIdforActiveUser(email);

        return NextResponse.json({ priceId });
    } catch (error) {
        console.error('Failed to get user plan:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}

import { pricing_plans } from "@/utils/constants";
import { getUserUploadCount } from "./summaries";
import { getDBConnection } from "./db";
import { syncUserSubscriptionFromStripe } from "./payments";
import { clerkClient, currentUser, User } from "@clerk/nextjs/server";

export async function getPriceIdforActiveUser(email: string) {
    if (!email) return null;
    const sql = await getDBConnection();

    const query = await sql`
        SELECT price_id FROM users
        WHERE LOWER(email) = LOWER(${email})
        AND status = 'active'
        LIMIT 1
    `;
    if (query?.[0]?.price_id) {
        return query[0].price_id as string;
    }

    return await syncUserSubscriptionFromStripe(email);
}


export async function hasActivePlan(email: string) {
    if (!email) return false;
    const sql = await getDBConnection();

    const query = await sql`
        SELECT price_id FROM users
        WHERE LOWER(email) = LOWER(${email})
        AND status = 'active'
        AND price_id IS NOT NULL
        LIMIT 1
    `;

    if (query.length > 0) {
        return true;
    }

    const syncedPriceId = await syncUserSubscriptionFromStripe(email);
    return Boolean(syncedPriceId);
}


export async function hasReachedUploadLimit(userId: string, email?: string) {
    const uploadCount = await getUserUploadCount(userId);

    let resolvedEmail = email;
    if (!resolvedEmail) {
        try {
            const activeUser = await currentUser();
            if (activeUser?.id === userId) {
                resolvedEmail = activeUser.emailAddresses?.[0]?.emailAddress;
            } else {
                const client = await clerkClient();
                const clerkUser = await client.users.getUser(userId);
                resolvedEmail = clerkUser.emailAddresses?.[0]?.emailAddress;
            }
        } catch {
            resolvedEmail = undefined;
        }
    }

    const priceId = resolvedEmail ? await getPriceIdforActiveUser(resolvedEmail) : null;

    const isPro = pricing_plans.find((p) => p.priceId === priceId || p.id === priceId)?.id === 'pro';

    const uploadLimit: number = isPro ? 1000 : 3;

    console.log("This is upload limit ", uploadLimit);
    console.log("This is upload count ", uploadCount);

    return {
        hasReachedLimit: uploadCount >= uploadLimit,
        uploadLimit,
        uploadCount
    };

}

export async function getSubscriptionStatcus(user: User) {
    const email = user?.emailAddresses?.[0]?.emailAddress;
    if (!email) return false;

    const hasSubscription = await hasActivePlan(email);
    return hasSubscription;
}
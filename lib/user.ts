import { pricing_plans } from "@/utils/constants";
import { getUserUploadCount } from "./summaries";




import { getDBConnection } from "./db";
import { User } from "@clerk/nextjs/server";



export async function getPriceIdforActiveUser(email: string) {
    if (!email) return null;
    const sql = await getDBConnection();

    const query = await sql`SELECT price_id from users where email = ${email} and status = 'active'`;
    return query?.[0]?.price_id || null;
}


export async function hasActivePlan(email: string) {
    if (!email) return false;
    const sql = await getDBConnection();

    const query = await sql`
        SELECT price_id FROM users
        WHERE email = ${email}
        AND status = 'active'
        AND price_id IS NOT NULL
    `;

    return query.length > 0;
}


export async function hasReachedUploadLimit(userId: string) {
    const uploadCount = await getUserUploadCount(userId);

    const priceId = await getPriceIdforActiveUser(userId)

    const isPro = pricing_plans.find((p) => p.id === priceId)?.id === 'pro'

    const uploadLimit: number = isPro ? 1000 : 3;

    console.log("This is upload limit ", uploadLimit)
    console.log("This is upload count ", uploadCount)

    return {
        hasReachedLimit: uploadCount >= uploadLimit,
        uploadLimit,
        uploadCount
    }

}

export async function getSubscriptionStatcus(user: User) {
    const email = user?.emailAddresses?.[0]?.emailAddress;
    if (!email) return false;

    const hasSubscription = await hasActivePlan(email);
    return hasSubscription;
}
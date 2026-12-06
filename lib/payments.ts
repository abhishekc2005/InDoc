import Stripe from "stripe";
import { getDBConnection } from "./db";

const inFlightSyncs = new Map<string, Promise<string | null>>();
const recentMissCache = new Map<string, number>();
const MISS_CACHE_TTL_MS = 10_000;

export async function handleCheckoutSessionCompleted({ session, stripe }: { session: Stripe.Checkout.Session; stripe: Stripe }) {

    console.log('checkout session complete', session);
    const customerId =
        typeof session.customer === "string"
            ? session.customer
            : session.customer?.id ?? "";
    const customer = customerId
        ? await stripe.customers.retrieve(customerId)
        : null;
    const customerEmail =
        (customer && !("deleted" in customer) ? customer.email : null) ??
        session.customer_details?.email ??
        session.customer_email ??
        null;
    const customerName =
        (customer && !("deleted" in customer) ? customer.name : null) ??
        session.customer_details?.name ??
        "";
    const priceId = session.line_items?.data[0]?.price?.id;

    if (customerEmail && priceId) {
        const sql = await getDBConnection();

        await createOrUpdateUser({
            sql,
            email: customerEmail,
            fullName: customerName,
            customerId: customerId || `guest_${session.id}`,
            priceId,
            status: 'active'
        });

        await createPayment({
            sql,
            session,
            priceId,
            userEmail: customerEmail,
        });
    }

}


async function createOrUpdateUser({
    sql,
    email,
    fullName,
    customerId,
    priceId,
    status
}: {
    sql: Awaited<ReturnType<typeof getDBConnection>>;
    email: string;
    fullName: string;
    customerId: string;
    priceId: string;
    status: string;
}) {
    try {
        const normalizedEmail = email.trim().toLowerCase();
        await sql`
            INSERT INTO users (email, full_name, customer_id, price_id, status)
            VALUES (${normalizedEmail}, ${fullName}, ${customerId}, ${priceId}, ${status})
            ON CONFLICT (email) DO UPDATE SET
                full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), users.full_name),
                customer_id = COALESCE(NULLIF(EXCLUDED.customer_id, ''), users.customer_id),
                price_id = EXCLUDED.price_id,
                status = EXCLUDED.status
        `;
    } catch (error) {
        console.error("Error creating or updating user", error)
    }
}


async function createPayment({ sql, session, priceId, userEmail }: { sql: Awaited<ReturnType<typeof getDBConnection>>, session: Stripe.Checkout.Session; priceId: string; userEmail: string }) {


    try {

        const { amount_total, id, status } = session;
        const normalizedEmail = userEmail.trim().toLowerCase();
        await sql`
            INSERT INTO payments (amount, status, stripe_payment_id, price_id, user_email)
            VALUES (${amount_total ?? 0}, ${status ?? 'complete'}, ${id}, ${priceId}, ${normalizedEmail})
            ON CONFLICT (stripe_payment_id) DO NOTHING
        `;
    } catch (error) {
        console.error("Error creating payment", error)
    }
}

export async function syncUserSubscriptionFromStripe(email: string): Promise<string | null> {
    const normalizedEmail = email?.trim().toLowerCase();
    if (!normalizedEmail) return null;

    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey || stripeKey.includes("dummy")) {
        return null;
    }

    const lastMiss = recentMissCache.get(normalizedEmail);
    if (lastMiss && Date.now() - lastMiss < MISS_CACHE_TTL_MS) {
        return null;
    }

    const existing = inFlightSyncs.get(normalizedEmail);
    if (existing) {
        return existing;
    }

    const syncPromise = (async (): Promise<string | null> => {
        try {
            const stripe = new Stripe(stripeKey);
            const sql = await getDBConnection();

            const customers = await stripe.customers.list({
                email: normalizedEmail,
                limit: 10,
            });

            for (const customer of customers.data) {
                if ("deleted" in customer && customer.deleted) continue;

                const subs = await stripe.subscriptions.list({
                    customer: customer.id,
                    status: "all",
                    limit: 10,
                });

                const activeSub = subs.data.find(
                    (s) => s.status === "active" || s.status === "trialing"
                );
                const priceId = activeSub?.items?.data?.[0]?.price?.id;

                if (activeSub && priceId) {
                    await createOrUpdateUser({
                        sql,
                        email: customer.email ?? normalizedEmail,
                        fullName: customer.name ?? "",
                        customerId: customer.id,
                        priceId,
                        status: "active",
                    });
                    recentMissCache.delete(normalizedEmail);
                    return priceId;
                }
            }

            // Fallback: check recent paid checkout sessions matching this email
            const sessions = await stripe.checkout.sessions.list({
                limit: 20,
                expand: ["data.line_items"],
            });

            const matchingSession = sessions.data.find((s) => {
                const sessionEmail = (
                    s.customer_details?.email ??
                    s.customer_email ??
                    ""
                )
                    .trim()
                    .toLowerCase();
                return (
                    sessionEmail === normalizedEmail &&
                    s.status === "complete" &&
                    s.payment_status === "paid" &&
                    Boolean(s.line_items?.data?.[0]?.price?.id)
                );
            });

            if (matchingSession) {
                const priceId = matchingSession.line_items!.data[0].price!.id;
                const customerId =
                    typeof matchingSession.customer === "string"
                        ? matchingSession.customer
                        : matchingSession.customer?.id ?? `guest_${matchingSession.id}`;
                await createOrUpdateUser({
                    sql,
                    email: normalizedEmail,
                    fullName: matchingSession.customer_details?.name ?? "",
                    customerId,
                    priceId,
                    status: "active",
                });
                await createPayment({
                    sql,
                    session: matchingSession,
                    priceId,
                    userEmail: normalizedEmail,
                });
                recentMissCache.delete(normalizedEmail);
                return priceId;
            }

            recentMissCache.set(normalizedEmail, Date.now());
            return null;
        } catch (error) {
            console.error("Failed to sync subscription from Stripe:", error);
            return null;
        } finally {
            inFlightSyncs.delete(normalizedEmail);
        }
    })();

    inFlightSyncs.set(normalizedEmail, syncPromise);
    return syncPromise;
}




export async function handleCheckoutSessionDeleted({ subscriptionId, stripe }: { subscriptionId: string; stripe: Stripe }) {

    console.log("Subscription Delte ", subscriptionId)
    try {
        const subscription= await stripe.subscriptions.retrieve(subscriptionId);

        const sql = await getDBConnection();

        await sql`update users set status ='cancelled' where customer_id = ${subscription.customer}`;

        console.log("Subscription cancelled successfully");

    } catch (error) {
        console.error("Error handling subscription deleted ", error)
    }

}


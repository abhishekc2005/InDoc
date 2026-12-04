import Stripe from "stripe";
import { getDBConnection } from "./db";


export async function handleCheckoutSessionCompleted({ session, stripe }: { session: Stripe.Checkout.Session; stripe: Stripe }) {

    console.log('checkout session complete', session);
    const customerId = session.customer as string;
    const customer = await stripe.customers.retrieve(customerId);
    const priceId = session.line_items?.data[0]?.price?.id;

    if ('email' in customer && priceId) {
        const { email, name } = customer;

        const sql = await getDBConnection();


        await createOrUpdateUser({
            sql,
            email: email as string,
            fullName: name as string,
            customerId,
            priceId: priceId as string,
            status: 'active'
        });

        await createPayment({
            sql,
            session,
            priceId: priceId as string,
            userEmail: email as string,
        })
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


        const user = await sql`SELECT * from users where email= ${email}`

        if (user.length === 0) {
            await sql`insert into users (email, full_name, customer_id , price_id, status) VALUES (${email}, ${fullName} , ${customerId} , ${priceId} ,${status})`
        }


    } catch (error) {
        console.error("Error creating or updating user", error)
    }
}


async function createPayment({ sql, session, priceId, userEmail }: { sql: Awaited<ReturnType<typeof getDBConnection>>, session: Stripe.Checkout.Session; priceId: string; userEmail: string }) {


    try {

        const { amount_total, id, status } = session
        await sql`INSERT INTO payments ( amount , status , stripe_payment_id , price_id , user_email) VALUES ( ${amount_total} , ${status}, ${id} ,${priceId} ,${userEmail} )`
    } catch (error) {
        console.error("Error creating payment", error)
    }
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


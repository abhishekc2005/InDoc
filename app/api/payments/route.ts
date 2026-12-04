import { NextRequest, NextResponse } from "next/server";

import Stripe from "stripe"
import { handleCheckoutSessionCompleted, handleCheckoutSessionDeleted } from "../../../lib/payments";
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const POST = async (req: NextRequest) => {

    const payload = await req.text();

    const sig = req.headers.get('stripe-signature');

    let event;

    const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET!

    try {
        event = stripe.webhooks.constructEvent(payload, sig!, endpointSecret);

        switch (event.type) {
            case 'checkout.session.completed':
                const sessionId = event.data.object.id;

                const session = await stripe.checkout.sessions.retrieve(sessionId, {
                    expand: ['line_items'],
                })
                await handleCheckoutSessionCompleted({ session, stripe })
                break;

            case 'customer.subscription.deleted':
                console.log("Customer subscription Delted")
                const subscription = event.data.object;
                const subscriptionId = event.data.object.id;

                await handleCheckoutSessionDeleted({ subscriptionId, stripe })

                console.log(subscription)
                break;

            default:
                console.log(`Unhandeled event type ${event.type}`)
        }
    } catch (err) {
        console.log(err)
        return NextResponse.json({ error: "invalid signature ", err }, { status: 400 })
    }

    return NextResponse.json({
        status: "success",
    })
}
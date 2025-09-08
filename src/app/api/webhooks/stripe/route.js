import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
});

// Initialize Supabase client with service role key
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(request) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  let event;

  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json(
      { error: 'Webhook signature verification failed' },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object);
        break;

      case 'customer.subscription.created':
        await handleSubscriptionCreated(event.data.object);
        break;

      case 'customer.subscription.updated':
        await handleSubscriptionUpdated(event.data.object);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object);
        break;

      case 'invoice.payment_succeeded':
        await handlePaymentSucceeded(event.data.object);
        break;

      case 'invoice.payment_failed':
        await handlePaymentFailed(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(session) {
  console.log('Checkout session completed:', session.id);
  
  const userId = session.metadata.userId;
  if (!userId) {
    console.error('No userId in checkout session metadata');
    return;
  }

  // Update customer record
  await supabase
    .from('customers')
    .upsert({
      user_id: userId,
      stripe_customer_id: session.customer,
      email: session.customer_details?.email,
    });
}

async function handleSubscriptionCreated(subscription) {
  console.log('Subscription created:', subscription.id);
  
  const userId = subscription.metadata.userId;
  if (!userId) {
    console.error('No userId in subscription metadata');
    return;
  }

  // Extract plan features from metadata (duration-based)
  const planFeatures = {
    seconds_per_month: parseInt(subscription.metadata.seconds_per_month || '0'),
    max_video_length: parseInt(subscription.metadata.max_video_length || '30'),
    watermark: subscription.metadata.watermark === 'true',
    quality_modes: subscription.metadata.quality_modes?.split(',') || [],
    support_level: subscription.metadata.support_level || 'email',
    analytics: subscription.metadata.analytics || 'basic',
    custom_templates: subscription.metadata.custom_templates === 'true',
    priority_generation: subscription.metadata.priority_generation === 'true',
    team_seats: parseInt(subscription.metadata.team_seats || '1'),
    custom_branding: subscription.metadata.custom_branding === 'true',
    bulk_generation: subscription.metadata.bulk_generation === 'true',
    api_access: subscription.metadata.api_access === 'true',
  };

  // Create subscription record
  await supabase
    .from('subscriptions')
    .upsert({
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      plan_features: planFeatures,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });

  // Reset usage counters for the new billing period
  await supabase
    .from('usage')
    .upsert({
      user_id: userId,
      seconds_used_this_month: 0,
      videos_generated_this_month: 0,
      billing_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      billing_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      updated_at: new Date().toISOString(),
    });
}

async function handleSubscriptionUpdated(subscription) {
  console.log('Subscription updated:', subscription.id);
  
  const userId = subscription.metadata.userId;
  if (!userId) {
    console.error('No userId in subscription metadata');
    return;
  }

  // Extract updated plan features from metadata (duration-based)
  const planFeatures = {
    seconds_per_month: parseInt(subscription.metadata.seconds_per_month || '0'),
    max_video_length: parseInt(subscription.metadata.max_video_length || '30'),
    watermark: subscription.metadata.watermark === 'true',
    quality_modes: subscription.metadata.quality_modes?.split(',') || [],
    support_level: subscription.metadata.support_level || 'email',
    analytics: subscription.metadata.analytics || 'basic',
    custom_templates: subscription.metadata.custom_templates === 'true',
    priority_generation: subscription.metadata.priority_generation === 'true',
    team_seats: parseInt(subscription.metadata.team_seats || '1'),
    custom_branding: subscription.metadata.custom_branding === 'true',
    bulk_generation: subscription.metadata.bulk_generation === 'true',
    api_access: subscription.metadata.api_access === 'true',
  };

  // Update subscription record
  await supabase
    .from('subscriptions')
    .update({
      status: subscription.status,
      current_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
      current_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
      plan_features: planFeatures,
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);
}

async function handleSubscriptionDeleted(subscription) {
  console.log('Subscription deleted:', subscription.id);
  
  // Update subscription status to canceled
  await supabase
    .from('subscriptions')
    .update({
      status: 'canceled',
      canceled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('stripe_subscription_id', subscription.id);
}

async function handlePaymentSucceeded(invoice) {
  console.log('Payment succeeded for invoice:', invoice.id);
  
  if (invoice.subscription) {
    // Reset usage counters for the new billing period
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const userId = subscription.metadata.userId;
    
    if (userId) {
      await supabase
        .from('usage')
        .upsert({
          user_id: userId,
          seconds_used_this_month: 0,
          videos_generated_this_month: 0,
          billing_period_start: new Date(subscription.current_period_start * 1000).toISOString(),
          billing_period_end: new Date(subscription.current_period_end * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        });
    }
  }
}

async function handlePaymentFailed(invoice) {
  console.log('Payment failed for invoice:', invoice.id);
  
  if (invoice.subscription) {
    // Optionally handle failed payments (e.g., send notification, update status)
    const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
    const userId = subscription.metadata.userId;
    
    if (userId) {
      console.log(`Payment failed for user ${userId}, subscription ${invoice.subscription}`);
      // You could send an email notification or update user status here
    }
  }
}
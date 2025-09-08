import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Get subscription details
    const { data: subscription, error: subscriptionError } = await supabase
      .from('subscriptions')
      .select('*')
      .eq('user_id', userId)
      .eq('status', 'active')
      .single();

    if (subscriptionError && subscriptionError.code !== 'PGRST116') {
      throw subscriptionError;
    }

    // Get usage details
    const { data: usage, error: usageError } = await supabase
      .from('usage')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (usageError && usageError.code !== 'PGRST116') {
      throw usageError;
    }

    // Determine user plan and features
    let planName = 'Free';
    let planFeatures = {
      seconds_per_month: 30, // 30 seconds for free tier
      max_video_length: 30, // 30 seconds max per video
      watermark: true,
      quality_modes: ['fast'],
      support_level: 'community',
      analytics: 'basic',
      custom_templates: false,
      priority_generation: false,
      team_seats: 1,
      custom_branding: false,
      bulk_generation: false,
      api_access: false,
    };

    if (subscription) {
      // Determine plan name based on seconds_per_month
      const secondsPerMonth = subscription.plan_features.seconds_per_month;
      if (secondsPerMonth <= 180) { // 3 minutes
        planName = 'Creator';
      } else if (secondsPerMonth <= 600) { // 10 minutes
        planName = 'Creator Pro';
      } else {
        planName = 'Business';
      }
      
      planFeatures = subscription.plan_features;
    }

    const response = {
      hasActiveSubscription: !!subscription,
      subscription: subscription ? {
        id: subscription.stripe_subscription_id,
        status: subscription.status,
        currentPeriodStart: subscription.current_period_start,
        currentPeriodEnd: subscription.current_period_end,
        planName,
        planFeatures,
      } : null,
      usage: usage ? {
        secondsUsedThisMonth: usage.seconds_used_this_month || 0,
        videosGeneratedThisMonth: usage.videos_generated_this_month || 0,
        billingPeriodStart: usage.billing_period_start,
        billingPeriodEnd: usage.billing_period_end,
      } : {
        secondsUsedThisMonth: 0,
        videosGeneratedThisMonth: 0,
        billingPeriodStart: new Date().toISOString(),
        billingPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      },
      limits: {
        secondsPerMonth: planFeatures.seconds_per_month,
        secondsRemaining: Math.max(0, planFeatures.seconds_per_month - (usage?.seconds_used_this_month || 0)),
        maxVideoLength: planFeatures.max_video_length,
        hasWatermark: planFeatures.watermark,
        qualityModes: planFeatures.quality_modes,
        hasCustomTemplates: planFeatures.custom_templates,
        hasPriorityGeneration: planFeatures.priority_generation,
        teamSeats: planFeatures.team_seats,
        hasCustomBranding: planFeatures.custom_branding,
        hasBulkGeneration: planFeatures.bulk_generation,
        hasApiAccess: planFeatures.api_access,
      }
    };

    return NextResponse.json(response);

  } catch (error) {
    console.error('Subscription status error:', error);
    return NextResponse.json(
      { error: 'Failed to get subscription status', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const { userId, action, videoDuration } = await request.json();

    if (!userId || !action) {
      return NextResponse.json(
        { error: 'User ID and action are required' },
        { status: 400 }
      );
    }

    if (action === 'increment_usage') {
      // Get current usage
      const { data: currentUsage } = await supabase
        .from('usage')
        .select('*')
        .eq('user_id', userId)
        .single();

      // Calculate new values
      const newVideoCount = (currentUsage?.videos_generated_this_month || 0) + 1;
      const newSecondsUsed = (currentUsage?.seconds_used_this_month || 0) + (videoDuration || 8); // Default 8 seconds if not provided

      // Increment video generation usage with duration
      const { data, error } = await supabase
        .from('usage')
        .upsert({
          user_id: userId,
          videos_generated_this_month: newVideoCount,
          seconds_used_this_month: newSecondsUsed,
          updated_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id'
        })
        .select();

      if (error) {
        throw error;
      }

      return NextResponse.json({ success: true, usage: data[0] });
    }

    return NextResponse.json(
      { error: 'Invalid action' },
      { status: 400 }
    );

  } catch (error) {
    console.error('Subscription action error:', error);
    return NextResponse.json(
      { error: 'Failed to perform action', details: error.message },
      { status: 500 }
    );
  }
}
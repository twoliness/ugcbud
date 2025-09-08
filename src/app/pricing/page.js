'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { Navbar } from '@/components/navigation/navbar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Check, Star, Zap, Crown, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Pricing plans configuration with Stripe metadata - Duration-based
const pricingPlans = [
  {
    id: 'free',
    name: 'Free',
    description: 'Try UGC video generation with watermark',
    price: 0,
    interval: 'month',
    icon: Zap,
    badge: 'Free Forever',
    stripePriceId: null, // No Stripe price for free tier
    features: [
      '30 seconds video per month',
      'Watermarked videos',
      'Basic content templates',
      'Standard 720p quality',
      'Community support',
      'Basic analytics'
    ],
    metadata: {
      seconds_per_month: '30',
      max_video_length: '30',
      watermark: 'true',
      quality_modes: 'fast',
      support_level: 'community',
      analytics: 'basic',
      custom_templates: 'false',
      priority_generation: 'false',
      team_seats: '1'
    }
  },
  {
    id: 'creator',
    name: 'Creator',
    description: 'Perfect for individual content creators',
    price: 12,
    interval: 'month',
    icon: Star,
    badge: null,
    stripePriceId: 'price_creator_monthly', // Replace with actual Stripe price ID
    features: [
      '3 minutes video per month',
      'Up to 1.5min per video',
      'No watermark',
      'HD 1080p quality',
      'Email support',
      'Advanced content templates',
      'Priority generation'
    ],
    metadata: {
      seconds_per_month: '180', // 3 minutes
      max_video_length: '90', // 1.5 minutes
      watermark: 'false',
      quality_modes: 'fast,quality',
      support_level: 'email',
      analytics: 'advanced',
      custom_templates: 'true',
      priority_generation: 'true',
      team_seats: '1'
    }
  },
  {
    id: 'creator_pro',
    name: 'Creator Pro',
    description: 'For serious content creators and small businesses',
    price: 29,
    interval: 'month',
    icon: Crown,
    badge: 'Most Popular',
    stripePriceId: 'price_creator_pro_monthly', // Replace with actual Stripe price ID
    features: [
      '10 minutes video per month',
      'Up to 3min per video',
      'No watermark',
      'HD 1080p quality',
      'Priority email support',
      'Custom branding options',
      'Advanced analytics',
      'Bulk video generation'
    ],
    metadata: {
      seconds_per_month: '600', // 10 minutes
      max_video_length: '180', // 3 minutes
      watermark: 'false',
      quality_modes: 'fast,quality',
      support_level: 'priority_email',
      analytics: 'advanced',
      custom_templates: 'unlimited',
      priority_generation: 'high',
      team_seats: '3',
      custom_branding: 'true',
      bulk_generation: 'true'
    }
  },
  {
    id: 'business',
    name: 'Business',
    description: 'For agencies and large-scale content production',
    price: 199,
    interval: 'month',
    icon: Crown,
    badge: 'Best Value',
    stripePriceId: 'price_business_monthly', // Replace with actual Stripe price ID
    features: [
      '30 minutes video per month',
      'Up to 10min per video',
      'No watermark',
      '4K quality available',
      'Dedicated support manager',
      'White-label options',
      'Custom analytics dashboard',
      'API access',
      'Team collaboration (10 seats)',
      'Priority generation queue'
    ],
    metadata: {
      seconds_per_month: '1800', // 30 minutes
      max_video_length: '600', // 10 minutes
      watermark: 'false',
      quality_modes: 'fast,quality,premium',
      support_level: 'dedicated',
      analytics: 'custom',
      custom_templates: 'unlimited',
      priority_generation: 'highest',
      team_seats: '10',
      custom_branding: 'white_label',
      bulk_generation: 'true',
      api_access: 'true',
      custom_integrations: 'true'
    }
  }
];

export default function PricingPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(null);

  useEffect(() => {
    // Get current user
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSubscribe = async (plan) => {
    if (!user) {
      // Redirect to auth page if not logged in
      window.location.href = '/auth';
      return;
    }

    setSubscribing(plan.id);

    try {
      // Call our API to create Stripe checkout session
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          priceId: plan.stripePriceId,
          userId: user.id,
          planMetadata: plan.metadata,
          successUrl: `${window.location.origin}/dashboard?success=true`,
          cancelUrl: `${window.location.origin}/pricing?canceled=true`,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const { url } = await response.json();
      window.location.href = url;
    } catch (error) {
      console.error('Subscription error:', error);
      toast.error('Failed to start subscription process');
    } finally {
      setSubscribing(null);
    }
  };

  const handleFreeSignup = () => {
    if (!user) {
      window.location.href = '/auth';
    } else {
      // User is already signed up and gets free tier by default
      window.location.href = '/create-video';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen p-6">
        <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center space-y-4 mb-16">
          <h1 className="text-4xl md:text-6xl font-bold">
            Choose Your Plan
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Start creating professional UGC videos with AI. No contracts, cancel anytime.
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>95% cost reduction</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>5-minute generation</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-500" />
              <span>Professional quality</span>
            </div>
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-16">
          {pricingPlans.map((plan) => {
            const Icon = plan.icon;
            const isPopular = plan.badge === 'Most Popular';
            
            return (
              <Card
                key={plan.id}
                className={`relative p-8 ${
                  isPopular ? 'border-primary shadow-lg scale-105' : ''
                }`}
              >
                {plan.badge && (
                  <Badge 
                    className="absolute -top-3 left-1/2 -translate-x-1/2"
                    variant={isPopular ? 'default' : 'secondary'}
                  >
                    {plan.badge}
                  </Badge>
                )}

                <div className="text-center space-y-4 mb-8">
                  <Icon className="w-12 h-12 mx-auto text-primary" />
                  <h3 className="text-2xl font-bold">{plan.name}</h3>
                  <p className="text-muted-foreground">{plan.description}</p>
                  <div className="space-y-2">
                    <div className="text-4xl font-bold">
                      {plan.price === 0 ? 'Free' : `$${plan.price}`}
                      {plan.price > 0 && (
                        <span className="text-lg font-normal text-muted-foreground">
                          /{plan.interval}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {plan.price > 0 
                        ? `$${(plan.price / (parseInt(plan.metadata.seconds_per_month) / 60)).toFixed(2)} per minute`
                        : 'No credit card required'
                      }
                    </p>
                  </div>
                </div>

                <div className="space-y-4 mb-8">
                  {plan.features.map((feature, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={plan.id === 'free' ? handleFreeSignup : () => handleSubscribe(plan)}
                  disabled={subscribing === plan.id}
                  className="w-full"
                  size="lg"
                  variant={isPopular ? 'default' : 'outline'}
                >
                  {subscribing === plan.id ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : plan.id === 'free' ? (
                    user ? 'Start Creating Free' : 'Get Started Free'
                  ) : user ? (
                    `Subscribe to ${plan.name}`
                  ) : (
                    'Sign In to Subscribe'
                  )}
                </Button>
              </Card>
            );
          })}
        </div>

        <Separator className="mb-16" />

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">
            Frequently Asked Questions
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">What's included in each plan?</h3>
              <p className="text-muted-foreground">
                Each plan includes different video generation limits, quality modes, and support levels. 
                All plans include access to our AI avatar technology and content templates.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Can I change plans anytime?</h3>
              <p className="text-muted-foreground">
                Yes! You can upgrade or downgrade your plan at any time. Changes take effect immediately, 
                and we'll prorate the billing accordingly.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">What payment methods do you accept?</h3>
              <p className="text-muted-foreground">
                We accept all major credit cards, PayPal, and bank transfers for Enterprise plans. 
                All payments are processed securely through Stripe.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Is there a free trial?</h3>
              <p className="text-muted-foreground">
                Yes! New users get 2 free video generations to test our platform. 
                No credit card required to get started.
              </p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center space-y-6 mt-16">
          <h2 className="text-3xl font-bold">Ready to get started?</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Join thousands of creators and businesses using UGCBuddie to create authentic, 
            professional videos at a fraction of the traditional cost.
          </p>
          {!user && (
            <Button size="lg" asChild>
              <a href="/auth">Get Started Free</a>
            </Button>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
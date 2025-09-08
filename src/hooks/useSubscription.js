'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export function useSubscription() {
  const [user, setUser] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    const fetchSubscriptionStatus = async (userId) => {
      try {
        const response = await fetch(`/api/subscription/status?userId=${userId}`);
        
        if (!response.ok) {
          throw new Error('Failed to fetch subscription status');
        }
        
        const data = await response.json();
        
        if (mounted) {
          setSubscription(data);
          setError(null);
        }
      } catch (err) {
        console.error('Subscription fetch error:', err);
        if (mounted) {
          setError(err.message);
          // Set free tier defaults on error
          setSubscription({
            hasActiveSubscription: false,
            subscription: null,
            usage: {
              secondsUsedThisMonth: 0,
              videosGeneratedThisMonth: 0,
            },
            limits: {
              secondsPerMonth: 30,
              secondsRemaining: 30,
              maxVideoLength: 30,
              hasWatermark: true,
              qualityModes: ['fast'],
              hasCustomTemplates: false,
              hasPriorityGeneration: false,
              teamSeats: 1,
              hasCustomBranding: false,
              hasBulkGeneration: false,
              hasApiAccess: false,
            }
          });
        }
      }
    };

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        fetchSubscriptionStatus(session.user.id);
      } else {
        setUser(null);
        setSubscription(null);
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription: authSubscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchSubscriptionStatus(session.user.id);
      } else {
        setUser(null);
        setSubscription(null);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      authSubscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (subscription) {
      setLoading(false);
    }
  }, [subscription]);

  const incrementUsage = async (videoDuration = 8) => {
    if (!user) return false;

    try {
      const response = await fetch('/api/subscription/status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          action: 'increment_usage',
          videoDuration: videoDuration,
        }),
      });

      if (response.ok) {
        // Refresh subscription data
        const statusResponse = await fetch(`/api/subscription/status?userId=${user.id}`);
        if (statusResponse.ok) {
          const data = await statusResponse.json();
          setSubscription(data);
        }
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to increment usage:', err);
      return false;
    }
  };

  const canGenerateVideo = (videoDuration = 8) => {
    if (!subscription) return false;
    return subscription.limits.secondsRemaining >= videoDuration;
  };

  const canGenerateVideoOfLength = (duration) => {
    if (!subscription) return false;
    return duration <= subscription.limits.maxVideoLength && 
           subscription.limits.secondsRemaining >= duration;
  };

  const hasFeature = (feature) => {
    if (!subscription) return false;
    return subscription.limits[feature] || false;
  };

  const getQualityModes = () => {
    if (!subscription) return ['fast'];
    return subscription.limits.qualityModes || ['fast'];
  };

  const getUsageText = () => {
    if (!subscription) return 'Loading...';
    
    const usedSeconds = subscription.usage.secondsUsedThisMonth;
    const totalSeconds = subscription.limits.secondsPerMonth;
    const remainingSeconds = subscription.limits.secondsRemaining;

    const formatTime = (seconds) => {
      if (seconds >= 60) {
        const minutes = Math.floor(seconds / 60);
        const remainderSeconds = seconds % 60;
        return remainderSeconds > 0 ? `${minutes}m ${remainderSeconds}s` : `${minutes}m`;
      }
      return `${seconds}s`;
    };

    return `${formatTime(usedSeconds)}/${formatTime(totalSeconds)} used this month (${formatTime(remainingSeconds)} remaining)`;
  };

  const getPlanName = () => {
    if (!subscription?.subscription) return 'Free';
    return subscription.subscription.planName || 'Free';
  };

  return {
    user,
    subscription,
    loading,
    error,
    incrementUsage,
    canGenerateVideo,
    canGenerateVideoOfLength,
    hasFeature,
    getQualityModes,
    getUsageText,
    getPlanName,
  };
}
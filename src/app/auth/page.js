'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Card } from '@/components/ui/card';
import { AuthButton } from '@/components/auth/auth-button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export default function AuthPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const error = searchParams.get('error');

  useEffect(() => {
    // Check if user is already authenticated
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser(session.user);
        // Redirect to dashboard if already authenticated
        router.push('/dashboard');
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        router.push('/dashboard');
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-background to-muted/20">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Welcome to UGCBuddie
          </h1>
          <p className="text-muted-foreground">
            Sign in to create professional AI avatar videos
          </p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Card className="p-8 shadow-lg border-0 bg-background/80 backdrop-blur-sm">
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold">Get Started</h2>
              <p className="text-sm text-muted-foreground">
                Sign in with your Google account to access UGCBuddie
              </p>
            </div>

            <AuthButton className="w-full h-12" />

            <div className="text-center space-y-3 text-xs text-muted-foreground">
              <p>
                By signing in, you agree to our Terms of Service and Privacy Policy
              </p>
              <div className="grid grid-cols-1 gap-2">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                  <span>Professional AI avatars</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                  <span>95% cost savings</span>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <div className="w-1 h-1 bg-green-500 rounded-full"></div>
                  <span>5-minute generation</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Need help? Contact support at{' '}
            <a href="mailto:support@ugcbuddie.com" className="text-primary hover:underline">
              support@ugcbuddie.com
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
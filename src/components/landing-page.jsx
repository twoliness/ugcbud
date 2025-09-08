'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Clock, 
  Users, 
  User,
  Sparkles, 
  Star,
  ArrowRight,
  Check,
  Video,
  Zap,
  Shield,
  DollarSign
} from 'lucide-react';

// Initialize Supabase client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export function LandingPage() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const stats = [
    { label: 'Video Generation Time', value: '< 5 min', icon: Clock },
    { label: 'Cost Reduction', value: '95%', icon: DollarSign },
    { label: 'Happy Creators', value: '10,000+', icon: Users },
    { label: 'Videos Generated', value: '100K+', icon: Video },
  ];

  const features = [
    {
      icon: Sparkles,
      title: 'AI-Powered Avatars',
      description: 'Transform your photo into a professional AI avatar that speaks and presents naturally.'
    },
    {
      icon: Zap,
      title: 'Lightning Fast',
      description: 'Generate professional videos in under 5 minutes. No filming, editing, or complex setup required.'
    },
    {
      icon: Shield,
      title: 'Professional Quality',
      description: 'Studio-quality videos with HD resolution, perfect lighting, and clear audio every time.'
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Fitness Coach',
      content: 'UGCBuddie transformed my marketing. I can create authentic workout demonstrations without spending hours on video production.',
      rating: 5
    },
    {
      name: 'Mike Rodriguez',
      role: 'E-commerce Owner',
      content: 'The quality is incredible and my customers love the personalized product demos. Sales increased by 40% since using UGCBuddie.',
      rating: 5
    },
    {
      name: 'Emma Thompson',
      role: 'Restaurant Manager',
      content: 'Perfect for showcasing our daily specials. The AI avatar feels so natural, our customers think it\'s real footage.',
      rating: 5
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-32 pb-20 px-6">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-purple-500/5"></div>
        <div className="relative max-w-6xl mx-auto text-center">
          <div className="mb-8">
            <Badge className="mb-6 px-4 py-2" variant="secondary">
              🎬 Generate Professional Videos in Minutes
            </Badge>
          </div>
          
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
            Create Authentic UGC Videos
            <br />
            <span className="text-primary">Without the Camera</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-4xl mx-auto leading-relaxed">
            Transform your photo into an AI avatar that creates professional testimonial videos. 
            95% cheaper than traditional production, ready in under 5 minutes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            {user ? (
              <Button size="lg" className="text-lg px-8 py-4 h-14 rounded-full" asChild>
                <Link href="/create-video">
                  <Play className="w-5 h-5 mr-2" />
                  Start Creating Videos
                </Link>
              </Button>
            ) : (
              <Button size="lg" className="text-lg px-8 py-4 h-14 rounded-full" asChild>
                <Link href="/auth">
                  <Play className="w-5 h-5 mr-2" />
                  Get Started Free
                </Link>
              </Button>
            )}
            
            <Button size="lg" variant="outline" className="text-lg px-8 py-4 h-14 rounded-full border-2" asChild>
              <Link href="/pricing">
                <DollarSign className="w-5 h-5 mr-2" />
                View Pricing
              </Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center p-6 rounded-2xl bg-background/50 backdrop-blur-sm border">
                  <Icon className="w-10 h-10 mx-auto mb-3 text-primary" />
                  <div className="text-3xl md:text-4xl font-bold mb-2">{stat.value}</div>
                  <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-6 bg-gradient-to-b from-muted/20 to-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Why Choose UGCBuddie?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              The fastest and most cost-effective way to create professional UGC videos that convert
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center group">
                  <div className="relative mb-6">
                    <div className="w-20 h-20 mx-auto bg-primary/10 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                      <Icon className="w-10 h-10 text-primary" />
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                  <p className="text-muted-foreground text-lg leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 bg-muted/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Simple 3-Step Process
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              From photo to professional video in minutes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            <div className="text-center relative">
              <div className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6 shadow-lg">
                1
              </div>
              <h3 className="text-2xl font-bold mb-4">Upload Your Photo</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Take a clear headshot photo and upload it to create your AI avatar
              </p>
              {/* Connection line */}
              <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary to-primary/20 z-0"></div>
            </div>

            <div className="text-center relative">
              <div className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6 shadow-lg">
                2
              </div>
              <h3 className="text-2xl font-bold mb-4">Write Your Script</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Choose from templates or write your own script for your testimonial or demo
              </p>
              {/* Connection line */}
              <div className="hidden md:block absolute top-10 left-1/2 w-full h-0.5 bg-gradient-to-r from-primary to-primary/20 z-0"></div>
            </div>

            <div className="text-center">
              <div className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center text-3xl font-bold mx-auto mb-6 shadow-lg">
                3
              </div>
              <h3 className="text-2xl font-bold mb-4">Generate & Download</h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Your AI avatar video is ready in minutes. Download and share anywhere
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Loved by Creators Worldwide
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              See what our community is saying about UGCBuddie
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-background rounded-2xl p-8 shadow-lg border hover:shadow-xl transition-shadow">
                <div className="flex mb-6">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-6 text-lg leading-relaxed italic">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-bold text-lg">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 bg-gradient-to-r from-primary to-primary/90 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="w-full h-full bg-repeat" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='2'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>
        <div className="max-w-5xl mx-auto text-center relative z-10">
          <h2 className="text-4xl md:text-6xl font-bold mb-6">
            Ready to Transform Your Content?
          </h2>
          <p className="text-xl opacity-90 mb-12 max-w-3xl mx-auto leading-relaxed">
            Join thousands of creators who are saving time and money while creating 
            professional videos with AI avatars.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            {user ? (
              <Button size="lg" variant="secondary" className="text-lg px-10 py-4 h-16 rounded-full font-semibold" asChild>
                <Link href="/create-video">
                  Start Creating Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            ) : (
              <Button size="lg" variant="secondary" className="text-lg px-10 py-4 h-16 rounded-full font-semibold" asChild>
                <Link href="/auth">
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-8 text-base opacity-80">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center">
                <Check className="w-3 h-3 text-green-900" />
              </div>
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center">
                <Check className="w-3 h-3 text-green-900" />
              </div>
              <span>30 seconds free video</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 rounded-full bg-green-400 flex items-center justify-center">
                <Check className="w-3 h-3 text-green-900" />
              </div>
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
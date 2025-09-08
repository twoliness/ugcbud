-- Create subscriptions table to store Stripe subscription information
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  stripe_subscription_id text unique not null,
  stripe_customer_id text not null,
  status text not null check (status in ('active', 'canceled', 'incomplete', 'incomplete_expired', 'past_due', 'paused', 'trialing', 'unpaid')),
  current_period_start timestamp with time zone not null,
  current_period_end timestamp with time zone not null,
  canceled_at timestamp with time zone,
  plan_features jsonb not null default '{}',
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Enable RLS
alter table subscriptions enable row level security;

-- Create policy for users to read their own subscription data
create policy "Users can read own subscription data"
  on subscriptions for select
  using (auth.uid() = user_id);

-- Create policy for service role to manage subscription data
create policy "Service role can manage subscription data"
  on subscriptions for all
  using (true);

-- Create index on user_id for faster lookups
create index if not exists subscriptions_user_id_idx on subscriptions(user_id);

-- Create index on stripe_subscription_id for faster lookups
create index if not exists subscriptions_stripe_subscription_id_idx on subscriptions(stripe_subscription_id);

-- Create index on status for faster filtering
create index if not exists subscriptions_status_idx on subscriptions(status);
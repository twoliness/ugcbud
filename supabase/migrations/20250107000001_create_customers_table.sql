-- Create customers table to store Stripe customer information
create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  stripe_customer_id text unique not null,
  email text not null,
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Enable RLS
alter table customers enable row level security;

-- Create policy for users to read their own customer data
create policy "Users can read own customer data"
  on customers for select
  using (auth.uid() = user_id);

-- Create policy for service role to manage customer data
create policy "Service role can manage customer data"
  on customers for all
  using (true);

-- Create index on user_id for faster lookups
create index if not exists customers_user_id_idx on customers(user_id);

-- Create index on stripe_customer_id for faster lookups
create index if not exists customers_stripe_customer_id_idx on customers(stripe_customer_id);
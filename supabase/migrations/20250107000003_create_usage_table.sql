-- Create usage table to track user video generation usage (duration-based)
create table if not exists usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null unique,
  seconds_used_this_month integer default 0 not null,
  videos_generated_this_month integer default 0 not null,
  billing_period_start timestamp with time zone not null default now(),
  billing_period_end timestamp with time zone not null default (now() + interval '1 month'),
  created_at timestamp with time zone default now() not null,
  updated_at timestamp with time zone default now() not null
);

-- Enable RLS
alter table usage enable row level security;

-- Create policy for users to read their own usage data
create policy "Users can read own usage data"
  on usage for select
  using (auth.uid() = user_id);

-- Create policy for service role to manage usage data
create policy "Service role can manage usage data"
  on usage for all
  using (true);

-- Create index on user_id for faster lookups (unique constraint already creates this)
-- create index if not exists usage_user_id_idx on usage(user_id);

-- Create function to update updated_at timestamp
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at columns
create trigger update_customers_updated_at before update on customers
  for each row execute function update_updated_at_column();

create trigger update_subscriptions_updated_at before update on subscriptions
  for each row execute function update_updated_at_column();

create trigger update_usage_updated_at before update on usage
  for each row execute function update_updated_at_column();
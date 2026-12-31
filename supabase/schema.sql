-- THE CHINESE CLUB — run this whole file in Supabase > SQL Editor > New query > Run
create extension if not exists pgcrypto;

create table if not exists categories (id uuid primary key default gen_random_uuid(), name text unique not null, image_url text, sort_order int default 0, active boolean default true, created_at timestamptz default now());
create table if not exists dishes (id uuid primary key default gen_random_uuid(), name text not null, description text, price numeric not null, category text not null, veg boolean default true, bestseller boolean default false, spice_level int default 0, image_url text, available boolean default true, sold_out boolean default false, created_at timestamptz default now());
create table if not exists customers (id uuid primary key default gen_random_uuid(), name text, phone text unique, email text, address text, reward_points int default 0, created_at timestamptz default now());
create table if not exists orders (id uuid primary key default gen_random_uuid(), order_code text unique not null, customer_name text, phone text, email text, address text, city text, pincode text, order_type text, table_no text, payment_method text, payment_status text, subtotal numeric, discount numeric default 0, delivery_fee numeric default 0, total numeric, status text default 'Order placed', coupon_code text, created_at timestamptz default now());
create table if not exists order_items (id uuid primary key default gen_random_uuid(), order_id uuid references orders(id) on delete cascade, dish_name text, price numeric, qty int);
create table if not exists coupons (id uuid primary key default gen_random_uuid(), code text unique not null, discount_type text, value numeric, min_order numeric default 0, max_discount numeric, expiry date, active boolean default true, created_at timestamptz default now());
create table if not exists reservations (id uuid primary key default gen_random_uuid(), customer_name text, phone text, reservation_date date, reservation_time time, guests int, status text default 'Requested', created_at timestamptz default now());
create table if not exists inventory_items (id uuid primary key default gen_random_uuid(), name text, quantity text, supplier text, low_stock boolean default false, created_at timestamptz default now());
create table if not exists staff (id uuid primary key default gen_random_uuid(), name text, role text, phone text, active boolean default true, created_at timestamptz default now());
create table if not exists settings (id int primary key default 1, restaurant_name text default 'THE CHINESE CLUB', address text, phone text, whatsapp text, email text, hours text, instagram text, delivery_fee numeric default 40, tax_percent numeric default 5, min_order numeric default 199, pay_upi boolean default true, pay_qr boolean default true, pay_razorpay boolean default true, pay_cash boolean default true);
create table if not exists loyalty_transactions (id uuid primary key default gen_random_uuid(), phone text, points int, reason text, created_at timestamptz default now());
create table if not exists bill_requests (id uuid primary key default gen_random_uuid(), table_no text, status text default 'Requested', created_at timestamptz default now());
create table if not exists contact_messages (id uuid primary key default gen_random_uuid(), name text, phone text, message text, created_at timestamptz default now());

-- Row Level Security: public can read menu/offers and place orders; tighten later with Supabase Auth for admin.
alter table categories enable row level security;
alter table dishes enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table coupons enable row level security;
alter table reservations enable row level security;
alter table inventory_items enable row level security;
alter table staff enable row level security;
alter table settings enable row level security;
alter table loyalty_transactions enable row level security;
alter table bill_requests enable row level security;
alter table contact_messages enable row level security;

do $$ declare t text; begin
  foreach t in array array['categories','dishes','coupons','settings'] loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('drop policy if exists "public write" on %I', t);
    execute format('create policy "public write" on %I for all using (true) with check (true)', t);
  end loop;
  foreach t in array array['customers','orders','order_items','reservations','inventory_items','staff','loyalty_transactions','bill_requests','contact_messages'] loop
    execute format('drop policy if exists "public insert" on %I', t);
    execute format('create policy "public insert" on %I for insert with check (true)', t);
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select using (true)', t);
    execute format('drop policy if exists "public update" on %I', t);
    execute format('create policy "public update" on %I for update using (true) with check (true)', t);
  end loop;
end $$;

insert into settings (id) values (1) on conflict (id) do nothing;
insert into categories (name, sort_order) values ('Starters',1),('Dim Sum',2),('Noodles',3),('Rice',4),('Main Course',5),('Soups',6),('Desserts',7),('Beverages',8) on conflict (name) do nothing;
insert into coupons (code, discount_type, value, min_order, max_discount) values ('CLUB10','percent',10,299,150),('FLAT100','flat',100,699,100),('FIRST50','flat',50,249,50) on conflict (code) do nothing;
insert into dishes (name, description, price, category, veg, bestseller, spice_level, image_url) values
('Chilli Chicken (Sample)','Wok-tossed chicken, peppers, chilli garlic sauce. Replace with your dish.',299,'Starters',false,true,3,'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?auto=format&fit=crop&w=800&q=80'),
('Veg Hakka Noodles (Sample)','Smoky wok noodles with crunchy vegetables.',199,'Noodles',true,true,1,'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=800&q=80'),
('Chicken Dim Sum (Sample)','Steamed dumplings, chilli oil dip. 8 pieces.',249,'Dim Sum',false,true,1,'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?auto=format&fit=crop&w=800&q=80'),
('Kung Pao Chicken (Sample)','Peanuts, dry chillies, Sichuan pepper.',319,'Main Course',false,true,3,'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80'),
('Honey Chilli Potato (Sample)','Crisp potato fingers, honey chilli glaze.',189,'Starters',true,true,2,'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80')
on conflict do nothing;

-- =====================================================================
-- RentMate Malang — Seed Demo Data (Admin, Partner/Owner, Customer)
-- Jalankan di Supabase Dashboard -> SQL Editor SETELAH menjalankan schema utama.
-- Password semua akun demo: Password123!
--   * Admin    : admin@rentmate.id
--   * Partner  : partner@rentmate.id
--   * Customer : customer@rentmate.id
-- =====================================================================

create extension if not exists pgcrypto;

do $$
declare
  v_admin_id    uuid := '11111111-1111-1111-1111-111111111111';
  v_partner_id  uuid := '22222222-2222-2222-2222-222222222222';
  v_customer_id uuid := '33333333-3333-3333-3333-333333333333';

  v_office_id   bigint;
  v_addr_id     bigint;

  v_m_nmax      bigint;
  v_m_vario     bigint;
  v_m_beat      bigint;
  v_m_pcx       bigint;
  v_m_cb150     bigint;
  v_m_pending   bigint;

  v_b_completed bigint;
  v_b_active    bigint;
  v_b_pending   bigint;
begin
  -- 1. Buat akun di auth.users (trigger on_auth_user_created otomatis mengisi public.users + role Customer)
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
    created_at, updated_at,
    confirmation_token, recovery_token,
    email_change, email_change_token_new, email_change_token_current,
    phone_change, phone_change_token, reauthentication_token,
    email_change_confirm_status
  )
  values
    (
      '00000000-0000-0000-0000-000000000000', v_admin_id, 'authenticated', 'authenticated',
      'admin@rentmate.id', crypt('Password123!', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Admin RentMate Malang","phone_number":"081111111111"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0
    ),
    (
      '00000000-0000-0000-0000-000000000000', v_partner_id, 'authenticated', 'authenticated',
      'partner@rentmate.id', crypt('Password123!', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Budi Partner Motor","phone_number":"081222222222"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0
    ),
    (
      '00000000-0000-0000-0000-000000000000', v_customer_id, 'authenticated', 'authenticated',
      'customer@rentmate.id', crypt('Password123!', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Rizky Penyewa","phone_number":"081333333333"}'::jsonb,
      now(), now(), '', '', '', '', '', '', '', '', 0
    )
  on conflict (id) do nothing;

  -- Identitas Supabase Auth untuk login email+password
  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  )
  values
    (gen_random_uuid(), v_admin_id, v_admin_id::text, jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@rentmate.id'), 'email', now(), now(), now()),
    (gen_random_uuid(), v_partner_id, v_partner_id::text, jsonb_build_object('sub', v_partner_id::text, 'email', 'partner@rentmate.id'), 'email', now(), now(), now()),
    (gen_random_uuid(), v_customer_id, v_customer_id::text, jsonb_build_object('sub', v_customer_id::text, 'email', 'customer@rentmate.id'), 'email', now(), now(), now())
  on conflict do nothing;

  -- 2. Tetapkan peran Admin & Owner (Customer sudah otomatis oleh trigger)
  insert into public.user_roles (user_id, role_id)
  select v_admin_id, role_id from public.roles where role_name = 'Admin'
  on conflict do nothing;

  insert into public.user_roles (user_id, role_id)
  select v_partner_id, role_id from public.roles where role_name = 'Owner'
  on conflict do nothing;

  -- 3. Ambil / pastikan kantor aktif tersedia
  select office_id into v_office_id from public.office_locations where is_active = true order by office_id limit 1;
  if v_office_id is null then
    insert into public.office_locations (office_name, address, latitude, longitude, is_active)
    values ('RentMate Malang - Pusat', 'Jl. Jend. Basuki Rahmat, Klojen, Kota Malang', -7.9786000, 112.6308000, true)
    returning office_id into v_office_id;
  end if;

  -- 4. Alamat Customer di Malang
  insert into public.user_addresses (user_id, label, address_detail, latitude, longitude, is_default)
  values
    (v_customer_id, 'Stasiun Malang Kota Baru', 'Jl. Trunojoyo No. 10, Klojen, Kota Malang', -7.9775000, 112.6370000, true)
  on conflict do nothing;

  select address_id into v_addr_id from public.user_addresses where user_id = v_customer_id limit 1;

  -- 5. Armada Motor milik Partner (5 Active + 1 Pending untuk antrean verifikasi Admin)
  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Yamaha', 'NMAX 155', 'N 4123 AB', 2023, 155, 'Automatic', 120000, 'Unit mulus terawat, nyaman untuk perjalanan Malang - Batu - Bromo. Termasuk 2 helm SNI dan jas hujan.', 'Active')
  on conflict do nothing
  returning motorcycle_id into v_m_nmax;
  if v_m_nmax is null then select motorcycle_id into v_m_nmax from public.motorcycles where plate_number = 'N 4123 AB'; end if;

  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Honda', 'Vario 160', 'N 5210 CD', 2023, 160, 'Automatic', 95000, 'Tarikan responsif dan irit bahan bakar. Bagasi luas, cocok untuk keliling kota Malang.', 'Active')
  on conflict do nothing
  returning motorcycle_id into v_m_vario;
  if v_m_vario is null then select motorcycle_id into v_m_vario from public.motorcycles where plate_number = 'N 5210 CD'; end if;

  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Honda', 'Beat Street', 'N 3318 EF', 2022, 110, 'Automatic', 75000, 'Lincah, ringan, dan sangat hemat BBM. Pilihan favorit mahasiswa & wisatawan solo.', 'Active')
  on conflict do nothing
  returning motorcycle_id into v_m_beat;
  if v_m_beat is null then select motorcycle_id into v_m_beat from public.motorcycles where plate_number = 'N 3318 EF'; end if;

  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Honda', 'PCX 160', 'N 6671 GH', 2024, 160, 'Automatic', 130000, 'Skutik premium dengan posisi berkendara sangat nyaman untuk jarak jauh.', 'Active')
  on conflict do nothing
  returning motorcycle_id into v_m_pcx;
  if v_m_pcx is null then select motorcycle_id into v_m_pcx from public.motorcycles where plate_number = 'N 6671 GH'; end if;

  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Honda', 'CB150R Streetfire', 'N 7782 IJ', 2022, 150, 'Manual', 110000, 'Motor kopling manual bertenaga untuk rute tanjakan Batu & Pujon.', 'Active')
  on conflict do nothing
  returning motorcycle_id into v_m_cb150;
  if v_m_cb150 is null then select motorcycle_id into v_m_cb150 from public.motorcycles where plate_number = 'N 7782 IJ'; end if;

  insert into public.motorcycles (owner_id, brand, model, plate_number, production_year, engine_capacity, transmission, daily_price, description, listing_status)
  values
    (v_partner_id, 'Yamaha', 'Aerox 155', 'N 8890 KL', 2024, 155, 'Automatic', 115000, 'Unit baru menunggu verifikasi admin.', 'Pending')
  on conflict do nothing
  returning motorcycle_id into v_m_pending;

  -- 6. Foto Motor (memakai aset lokal /images/hero-motor.png agar langsung tampil tanpa external URL)
  insert into public.motorcycle_photos (motorcycle_id, photo_url, is_primary)
  values
    (v_m_nmax, '/images/hero-motor.png', true),
    (v_m_vario, '/images/hero-motor.png', true),
    (v_m_beat, '/images/hero-motor.png', true),
    (v_m_pcx, '/images/hero-motor.png', true),
    (v_m_cb150, '/images/hero-motor.png', true)
  on conflict do nothing;

  -- 7. Contoh Transaksi Booking (Completed, Active, Pending) jika belum ada
  if not exists (select 1 from public.bookings where customer_id = v_customer_id) then
    -- Booking 1: Completed (dengan Delivery, Payment Paid, Owner Earning, dan Review)
    insert into public.bookings (
      customer_id, motorcycle_id, start_date, end_date, rental_days,
      daily_price, rental_subtotal, delivery_option, booking_status, total_amount
    ) values (
      v_customer_id, v_m_nmax,
      now() - interval '5 days', now() - interval '3 days', 2,
      120000, 240000, 'Delivery', 'Pending', 246000
    ) returning booking_id into v_b_completed;

    insert into public.delivery_details (booking_id, office_id, address_id, distance_km, price_per_km, delivery_fee, delivery_status, delivered_at)
    values (v_b_completed, v_office_id, v_addr_id, 2.00, 3000, 6000, 'Delivered', now() - interval '5 days');

    insert into public.payments (booking_id, payment_method, amount, payment_status, transaction_reference, paid_at)
    values (v_b_completed, 'QRIS', 246000, 'Paid', 'QRIS-SEED-001', now() - interval '5 days');

    update public.bookings set booking_status = 'Active' where booking_id = v_b_completed;
    update public.bookings set booking_status = 'Completed' where booking_id = v_b_completed;

    insert into public.reviews (booking_id, customer_id, rating, comment)
    values (v_b_completed, v_customer_id, 5, 'Motor NMAX sangat bersih, tarikan enteng ke Batu, dan diantar tepat waktu ke Stasiun Malang!');

    -- Booking 2: Active (sedang disewa saat ini)
    insert into public.bookings (
      customer_id, motorcycle_id, start_date, end_date, rental_days,
      daily_price, rental_subtotal, delivery_option, booking_status, total_amount
    ) values (
      v_customer_id, v_m_vario,
      now() - interval '1 day', now() + interval '2 days', 3,
      95000, 285000, 'Pickup', 'Pending', 285000
    ) returning booking_id into v_b_active;

    insert into public.payments (booking_id, payment_method, amount, payment_status, transaction_reference, paid_at)
    values (v_b_active, 'Transfer', 285000, 'Paid', 'TRF-SEED-002', now() - interval '1 day');

    update public.bookings set booking_status = 'Active' where booking_id = v_b_active;

    -- Booking 3: Pending (menunggu pembayaran)
    insert into public.bookings (
      customer_id, motorcycle_id, start_date, end_date, rental_days,
      daily_price, rental_subtotal, delivery_option, booking_status, total_amount
    ) values (
      v_customer_id, v_m_beat,
      now() + interval '3 days', now() + interval '5 days', 2,
      75000, 150000, 'Pickup', 'Pending', 150000
    ) returning booking_id into v_b_pending;
  end if;
end $$;

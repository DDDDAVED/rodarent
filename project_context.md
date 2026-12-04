# RentMate Malang — Project Context

Motorcycle Rental Marketplace for Malang, Indonesia. Customers rent motorcycles from private owners or
rental companies. Owners list motorcycles and monitor rental status. Admin verifies and manages everything.
All UI text is in Bahasa Indonesia. Code, comments, identifiers in English.

## Stack
Next.js (latest, App Router, TypeScript), Tailwind CSS, shadcn/ui, lucide-react, @supabase/supabase-js + @supabase/ssr,
react-hook-form + zod, date-fns, deployed on Vercel. Backend = Supabase (Postgres, Auth, Storage). No other backend.
Use Server Actions / Route Handlers for mutations. Never expose SUPABASE_SERVICE_ROLE_KEY to the client.

## Actors (one account can have many roles via user_roles)
Admin, Owner, Customer. New signups are Customer. A Customer becomes Owner via RPC `become_owner()`.

## Database (already created in Supabase, DO NOT recreate or alter; schema file: 01_schema_supabase.sql)
Tables: users (user_id = auth uid), roles, user_roles, user_addresses, motorcycles, motorcycle_photos,
motorcycle_availability, bookings, booking_status_history, payments, office_locations, delivery_details,
owner_earnings, owner_payouts, reviews. RLS is enabled everywhere.

Views: v_motorcycle_catalog (public, active only: brand, model, production_year, engine_capacity, transmission,
daily_price, description, primary_photo, avg_rating, review_count, owner_name), v_motorcycle_reviews,
v_owner_motorcycle_status (rental_status: 'Tersedia' | 'Dipesan' | 'Sedang Disewa' | 'Diblokir' | 'Tidak Aktif',
plus active_until, next_booking_start).

RPCs (supabase.rpc):
- create_booking(p_motorcycle_id, p_start, p_end, p_delivery_option 'Pickup'|'Delivery', p_address_id, p_office_id, p_distance_km, p_price_per_km default 3000) -> booking row. Calculates days, price snapshot, delivery fee, total.
- update_booking_status(p_booking_id, p_new_status, p_notes) — customer: cancel; owner: Confirmed->Active, Active->Completed; admin: any valid transition.
- get_unavailable_ranges(p_motorcycle_id) -> start_at, end_at, source ('booking'|'blocked') for disabling calendar dates.
- become_owner(), admin_dashboard_stats() -> json.

Business logic already enforced by DB triggers (frontend only needs to show friendly errors):
- Overlapping bookings rejected by exclusion constraint (Postgres error code 23P01 -> show "Motor sudah dipesan pada tanggal tersebut").
- Owner-created motorcycles start as listing_status 'Pending'; only Admin can set 'Active' / 'Rejected'.
- Payment inserted by customer is always 'Pending'; amount must equal booking.total_amount. Admin sets 'Paid' -> booking auto 'Confirmed'.
- Booking can become 'Active'/'Completed' only if a Paid payment exists. Delivery bookings must have delivery_details.
- On 'Completed': owner_earnings row auto-created (platform fee 10% of rental_subtotal; delivery fee is platform income, not owner income).
- Admin sets owner_earnings.earning_status 'Pending' -> 'Available'. Owner may request payout (owner_payouts, status 'Pending') only for 'Available' earnings. Admin sets payout 'Processed' -> earning becomes 'Paid'.
- Reviews only for 'Completed' bookings by the same customer, one per booking.

Booking status labels (UI): Pending=Menunggu Pembayaran, Confirmed=Terkonfirmasi, Active=Sedang Disewa, Completed=Selesai, Cancelled=Dibatalkan.
Storage bucket `motorcycle-photos` (public). Upload path must be `{user_id}/{filename}`.

## Routes
Public: `/`, `/motor` (catalog + filters), `/motor/[id]`, `/login`, `/register`
Customer: `/dashboard` (bookings, history, addresses, profile), `/checkout/[bookingId]`
Owner: `/owner` (overview + monitoring), `/owner/motors`, `/owner/motors/new`, `/owner/motors/[id]` (edit, photos, availability), `/owner/bookings`, `/owner/earnings`
Admin: `/admin` (stats), `/admin/users`, `/admin/motors` (verify), `/admin/bookings`, `/admin/payments`, `/admin/deliveries`, `/admin/payouts`, `/admin/reviews`, `/admin/offices`
Protect routes in middleware by role (check user_roles).

## Design system (match the reference screenshot "Rental Motor" blue + yellow design)
- Colors: navy #0A2A6B (primary), deep navy #061A45 (hero/footers), royal blue #1E4FD8 (links/hover),
  yellow #FFC914 (accent/CTA badges), page bg #F3F6FC, card #FFFFFF, ink #0F172A, muted #64748B, border #E2E8F0.
  Success #16A34A, danger #DC2626. Define as CSS variables / Tailwind theme tokens.
- Font: Plus Jakarta Sans (next/font/google). Hero headline: weight 800, italic, uppercase, tight leading.
- Radius: cards 20px, buttons 12px (pill for badges). Soft shadows (0 8px 30px rgba(10,42,107,.08)).
- Components: navy solid primary button, outlined secondary button, yellow accent button for key CTAs,
  small yellow "BEST" badge, pill section labels (e.g. "Armada Kami" with a dot), rating with yellow star.
- Hero: navy gradient with subtle grid/tech line pattern, big motorcycle PNG (transparent) at right overlapping edge,
  floating white mini-cards (rating 5.0, "2k+ pengguna"), three feature chips at bottom (Lengkap, Murah, Mudah).
- Motor card: white card, image on soft-gray panel, name, category (Matic/Sport/Bebek), spec row
  (CC • Transmisi • Tahun), rating, "Mulai dari Rp85.000/hari", two buttons: [Sewa] navy, [Detail] outline.
- Dark navy sections with white text for testimonials / CTA; white cards on #F3F6FC for everything else.
- Fully responsive (mobile-first), accessible contrast, skeleton loading states, empty states, toast feedback.
- Images: use next/image. Hero image expected at /public/images/hero-motor.png (transparent PNG; create a placeholder if missing).
  Motor without photo shows a neutral placeholder illustration. Never hotlink external stock images.


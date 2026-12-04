-- =====================================================================
-- Fix "Database error querying schema" pada akun seed di auth.users
-- Jalankan di Supabase Dashboard -> SQL Editor -> Run
--
-- Penyebab: Supabase GoTrue (Auth) men-scan kolom token/change di
-- auth.users ke tipe string Go (bukan nullable), sehingga nilai NULL
-- pada email_change / phone_change / token menyebabkan error schema.
-- =====================================================================

update auth.users
set
  confirmation_token         = coalesce(confirmation_token, ''),
  recovery_token             = coalesce(recovery_token, ''),
  email_change               = coalesce(email_change, ''),
  email_change_token_new     = coalesce(email_change_token_new, ''),
  email_change_token_current = coalesce(email_change_token_current, ''),
  phone_change               = coalesce(phone_change, ''),
  phone_change_token         = coalesce(phone_change_token, ''),
  reauthentication_token     = coalesce(reauthentication_token, ''),
  email_change_confirm_status = coalesce(email_change_confirm_status, 0)
where email in ('admin@rentmate.id', 'partner@rentmate.id', 'customer@rentmate.id');

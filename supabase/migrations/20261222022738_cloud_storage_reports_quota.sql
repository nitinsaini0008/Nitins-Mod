/*
# Cloud storage bucket, report counter, and quota helpers

1. Storage changes
- Creates a PRIVATE bucket `user-files` with a 50 MB per-file upload limit.
- Adds 4 RLS policies on storage.objects for that bucket: every signed-in user may
  list/read/add/remove files ONLY inside their own folder (`<user-id>/...`).
  Anonymous users get no access. Files are private (no public URL reads).

2. Modified tables
- `messages`: new nullable column `app_slug` (text) — when a report is about a
  specific listing, the slug is stored so a public per-app report counter can be
  computed without exposing message contents.

3. New Functions
- `get_report_count(p_slug text)` — SECURITY DEFINER, returns how many 'report'
  messages exist for that app slug. Public (anon + authenticated) so detail pages
  can show a real counter; it exposes only a count, never message content.
- `storage_used_bytes()` — SECURITY DEFINER, returns the authenticated user's
  current total bytes used in the `user-files` bucket.
- `storage_quota_ok(p_bytes bigint)` — SECURITY DEFINER, returns true when adding
  p_bytes more bytes keeps the caller under the enforced 100 MB per-account quota.
  This is the REAL limit the app enforces — no invented capacities.

4. Security changes
- storage.objects policies scoped to auth.uid() folder + bucket.
- Grants: EXECUTE on get_report_count to anon, authenticated; EXECUTE on
  storage_used_bytes / storage_quota_ok to authenticated only.
- messages INSERT grant already exists at table level and covers app_slug.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('user-files', 'user-files', false, 52428800)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE messages ADD COLUMN IF NOT EXISTS app_slug text;

DROP POLICY IF EXISTS "user-files select own" ON storage.objects;
CREATE POLICY "user-files select own"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "user-files insert own" ON storage.objects;
CREATE POLICY "user-files insert own"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "user-files delete own" ON storage.objects;
CREATE POLICY "user-files delete own"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "user-files update own" ON storage.objects;
CREATE POLICY "user-files update own"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'user-files' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE OR REPLACE FUNCTION get_report_count(p_slug text)
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT count(*) FROM messages
  WHERE kind = 'report' AND app_slug = p_slug;
$$;

REVOKE EXECUTE ON FUNCTION get_report_count(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_report_count(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION storage_used_bytes()
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = storage, public
STABLE
AS $$
  SELECT COALESCE(sum((metadata->>'size')::bigint), 0)
  FROM objects
  WHERE bucket_id = 'user-files'
    AND (storage.foldername(name))[1] = auth.uid()::text;
$$;

CREATE OR REPLACE FUNCTION storage_quota_ok(p_bytes bigint)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = storage, public
STABLE
AS $$
  SELECT COALESCE(sum((metadata->>'size')::bigint), 0) + p_bytes <= 104857600
  FROM objects
  WHERE bucket_id = 'user-files'
    AND (storage.foldername(name))[1] = auth.uid()::text;
$$;

REVOKE EXECUTE ON FUNCTION storage_used_bytes() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION storage_quota_ok(bigint) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION storage_used_bytes() TO authenticated;
GRANT EXECUTE ON FUNCTION storage_quota_ok(bigint) TO authenticated;
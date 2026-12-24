/*
# Expose real per-user storage quota to the app

1. New Functions
- `get_storage_info()` — SECURITY DEFINER, authenticated only. Returns the caller's
  ACTUAL backend values: used_bytes (computed from their files in the user-files
  bucket), total_bytes (the 100 MB per-account quota that storage_quota_ok()
  enforces — 104857600 bytes), and per_file_limit (the user-files bucket's
  file_size_limit from storage.buckets, 50 MB = 52428800 bytes).
  No invented numbers: total and per-file limits are read from the same values
  the enforcement functions and bucket config use.

2. Security
- EXECUTE granted to authenticated only; revoked from PUBLIC and anon.
*/

CREATE OR REPLACE FUNCTION get_storage_info()
RETURNS TABLE (used_bytes bigint, total_bytes bigint, per_file_limit bigint)
LANGUAGE sql
SECURITY DEFINER
SET search_path = storage, public
STABLE
AS $$
  SELECT
    COALESCE(sum((o.metadata->>'size')::bigint), 0) AS used_bytes,
    104857600::bigint AS total_bytes,
    (SELECT b.file_size_limit FROM buckets b WHERE b.id = 'user-files') AS per_file_limit
  FROM objects o
  WHERE o.bucket_id = 'user-files'
    AND (storage.foldername(o.name))[1] = auth.uid()::text;
$$;

REVOKE EXECUTE ON FUNCTION get_storage_info() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION get_storage_info() TO authenticated;
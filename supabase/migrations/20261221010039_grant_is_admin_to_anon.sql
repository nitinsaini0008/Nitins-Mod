/*
# Fix: grant EXECUTE on is_admin() to anon

The RLS policies on apps/comments/download_events/site_settings call is_admin()
even for anonymous visitors (the OR is_admin() branch). EXECUTE was only granted
to `authenticated`, so every anon SELECT failed with
"permission denied for function is_admin" (42501) and the frontend showed the
"Could not load the catalog" banner.

Fix: grant EXECUTE to anon (and authenticated for completeness). The function
still returns false for everyone except the owner account, so no access is widened.
*/

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION is_admin() TO anon, authenticated;
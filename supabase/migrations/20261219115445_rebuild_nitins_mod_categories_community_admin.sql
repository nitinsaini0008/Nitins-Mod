/*
# Rebuild Nitin's Mod: new categories, extended app fields, community + analytics, owner-locked admin

1. Data changes
- DELETED all seeded sample apps (user explicitly requested removal of all fake/sample listings).
  The catalog launches empty; admins add real listings via the Admin panel.

2. Modified tables
- `apps`:
  - `category` widened to the 13 new categories (android-apps, android-games, pc-software,
    pc-games, cybersecurity-tools, networking-tools, productivity, education, entertainment,
    photo-video-editing, utilities, open-source, other).
  - New columns: `size` (text), `platform` (text[]), `screenshots` (text[]), `changelog` (text),
    `license` (text), `checksum` (text).
  - NO stored rating/download-count columns: these are computed from real `comments` and
    `download_events` only (no fake stats possible).

3. New Tables
- `comments` — visitor ratings/reviews. `app_id` FK cascade, optional `name`/`email`,
  `rating` 1-5, `body`, `status` pending|approved|rejected. Only admins can approve.
- `download_events` — one row per download click. `app_id` FK cascade, `created_at`.
  Insert-only for the public (no public read).
- `site_settings` — key/value JSON settings. Public read, admin write.

4. Security changes
- DROPPED `claim_admin()` (open first-claim hole). `is_admin()` now requires BOTH:
  the authenticated JWT email equals nitinsainiboy8000@gmail.com AND a row in `admins`.
- New SECURITY DEFINER trigger `sync_admin_on_user` on auth.users: when a CONFIRMED account
  with that exact email appears, it is added to `admins`. Nobody else can ever get an admin row
  (`admins` keeps RLS with no public policies).
- `comments`: everyone reads approved rows (admins see all); everyone may INSERT but the
  database forces status='pending' (clients cannot self-approve); only admins update/delete.
- `download_events`: everyone may INSERT, only admins SELECT.
- `site_settings`: everyone reads, only admins write (separate INSERT/UPDATE/DELETE policies).
- Grants updated to match, including USAGE on the download_events identity sequence for
  inserting roles. EXECUTE on get_app_stats() granted to anon + authenticated.

5. New Functions
- `get_app_stats()` — one call returning per-app: total downloads, downloads in last 7 days,
  average rating and rating count (from APPROVED comments only). Powers cards, trending and
  popular sections without N+1 queries.

6. Indexes
- comments(app_id, status), download_events(app_id, created_at), download_events(created_at).
*/

DELETE FROM apps;

ALTER TABLE apps DROP CONSTRAINT apps_category_check;
ALTER TABLE apps ADD CONSTRAINT apps_category_check CHECK (category IN (
  'android-apps','android-games','pc-software','pc-games','cybersecurity-tools',
  'networking-tools','productivity','education','entertainment',
  'photo-video-editing','utilities','open-source','other'));

ALTER TABLE apps
  ADD COLUMN IF NOT EXISTS size text,
  ADD COLUMN IF NOT EXISTS platform text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS screenshots text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS changelog text,
  ADD COLUMN IF NOT EXISTS license text,
  ADD COLUMN IF NOT EXISTS checksum text;

DROP FUNCTION IF EXISTS claim_admin();

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT auth.jwt()->>'email' = 'nitinsainiboy8000@gmail.com'
    AND EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid());
$$;

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION sync_admin_from_auth()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email = 'nitinsainiboy8000@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO admins (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS sync_admin_on_user ON auth.users;
CREATE TRIGGER sync_admin_on_user
AFTER INSERT OR UPDATE OF email, email_confirmed_at
ON auth.users
FOR EACH ROW
EXECUTE FUNCTION sync_admin_from_auth();

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  app_id uuid NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  name text,
  email text,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 5000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Approved comments are readable" ON comments;
CREATE POLICY "Approved comments are readable"
ON comments FOR SELECT
TO anon, authenticated
USING (status = 'approved' OR is_admin());

DROP POLICY IF EXISTS "Anyone may submit a pending comment" ON comments;
CREATE POLICY "Anyone may submit a pending comment"
ON comments FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'pending');

DROP POLICY IF EXISTS "Admins can update comments" ON comments;
CREATE POLICY "Admins can update comments"
ON comments FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete comments" ON comments;
CREATE POLICY "Admins can delete comments"
ON comments FOR DELETE
TO authenticated
USING (is_admin());

CREATE TABLE IF NOT EXISTS download_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  app_id uuid NOT NULL REFERENCES apps(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE download_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone records a download click" ON download_events;
CREATE POLICY "Anyone records a download click"
ON download_events FOR INSERT
TO anon, authenticated
WITH CHECK (app_id IS NOT NULL);

DROP POLICY IF EXISTS "Admins read download events" ON download_events;
CREATE POLICY "Admins read download events"
ON download_events FOR SELECT
TO authenticated
USING (is_admin());

CREATE TABLE IF NOT EXISTS site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Settings are publicly readable" ON site_settings;
CREATE POLICY "Settings are publicly readable"
ON site_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert settings" ON site_settings;
CREATE POLICY "Admins can insert settings"
ON site_settings FOR INSERT
TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update settings" ON site_settings;
CREATE POLICY "Admins can update settings"
ON site_settings FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete settings" ON site_settings;
CREATE POLICY "Admins can delete settings"
ON site_settings FOR DELETE
TO authenticated
USING (is_admin());

CREATE OR REPLACE FUNCTION get_app_stats()
RETURNS TABLE (
  app_id uuid,
  downloads_total bigint,
  downloads_7d bigint,
  rating_avg numeric,
  rating_count bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT
    a.id,
    count(e.id) AS downloads_total,
    count(e.id) FILTER (WHERE e.created_at > now() - interval '7 days') AS downloads_7d,
    (SELECT round(avg(c.rating), 2) FROM comments c
      WHERE c.app_id = a.id AND c.status = 'approved') AS rating_avg,
    (SELECT count(*) FROM comments c
      WHERE c.app_id = a.id AND c.status = 'approved') AS rating_count
  FROM apps a
  LEFT JOIN download_events e ON e.app_id = a.id
  GROUP BY a.id;
$$;

REVOKE EXECUTE ON FUNCTION get_app_stats() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION get_app_stats() TO anon, authenticated;

GRANT SELECT ON site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON site_settings TO authenticated;
GRANT SELECT, INSERT ON comments TO anon, authenticated;
GRANT UPDATE, DELETE ON comments TO authenticated;
GRANT INSERT ON download_events TO anon, authenticated;
GRANT SELECT ON download_events TO authenticated;
GRANT USAGE ON SEQUENCE download_events_id_seq TO anon, authenticated;

CREATE INDEX IF NOT EXISTS comments_app_status_idx ON comments (app_id, status);
CREATE INDEX IF NOT EXISTS download_events_app_created_idx ON download_events (app_id, created_at);
CREATE INDEX IF NOT EXISTS download_events_created_idx ON download_events (created_at);
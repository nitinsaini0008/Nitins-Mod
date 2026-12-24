/*
# Create apps, messages and admins tables for Nitin's Mod

1. New Tables
- `apps` — the catalog of downloadable items: cybersecurity projects, games, tools and Nitin-OS releases.
  - `id` (uuid, primary key)
  - `slug` (text, unique, url-friendly identifier used by detail pages)
  - `title` (text, not null)
  - `tagline` (text, short one-line summary)
  - `description` (text, long description)
  - `category` (text, one of 'project' | 'game' | 'tool' | 'os')
  - `version` (text)
  - `download_url` (text, https link to the download)
  - `image_url` (text, optional cover image)
  - `tags` (text[], searchable keywords)
  - `status` (text, 'draft' | 'published', default 'draft')
  - `featured` (boolean, default false)
  - `created_at`, `updated_at` (timestamps)
- `messages` — submissions from the Request / Contact / Report forms.
  - `id` (uuid, primary key)
  - `kind` (text, one of 'request' | 'contact' | 'report')
  - `name`, `email`, `subject`, `body` (text)
  - `status` (text, 'new' | 'archived', default 'new')
  - `created_at` (timestamp)
- `admins` — list of admin user ids. No client-facing policies: only the
  SECURITY DEFINER helper reads it.
  - `user_id` (uuid, primary key, references auth.users)
  - `created_at` (timestamp)

2. New Functions (SECURITY DEFINER, search_path locked)
- `is_admin()` — returns true when the current authenticated user is in `admins`.
- `claim_admin()` — atomically inserts the current user into `admins` ONLY while
  the table is empty (single statement check+insert so two users cannot both claim).
  Returns true when the caller became the admin.

3. Security
- RLS enabled on `apps`, `messages`, `admins`.
- `apps`: everyone (anon + authenticated) can SELECT published rows; admins
  (via is_admin()) can SELECT all rows incl. drafts, INSERT, UPDATE, DELETE.
- `messages`: anyone (anon + authenticated) can INSERT a new message
  (WITH CHECK status='new'); only admins can SELECT, UPDATE (archive), DELETE.
- `admins`: no policies — locked down; accessed only through the definer functions.
- Grants: SELECT on apps to anon+authenticated; full CRUD on apps to
  authenticated (admin policies enforce the rest); INSERT on messages to
  anon+authenticated; SELECT/UPDATE/DELETE on messages to authenticated;
  EXECUTE on is_admin/claim_admin to authenticated only.
- Triggers keep `apps.updated_at` current.

4. Constraints
- `apps.category` in ('project','game','tool','os'); `apps.status` in ('draft','published').
- `messages.kind` in ('request','contact','report'); `messages.status` in ('new','archived');
  email format CHECK; body length CHECK.

5. Seed
- 10 published rows covering projects, games, tools and Nitin-OS.
*/

CREATE TABLE IF NOT EXISTS apps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  tagline text,
  description text,
  category text NOT NULL DEFAULT 'project' CHECK (category IN ('project','game','tool','os')),
  version text,
  download_url text,
  image_url text,
  tags text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL CHECK (kind IN ('request','contact','report')),
  name text NOT NULL,
  email text NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text,
  body text NOT NULL CHECK (char_length(body) <= 5000),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','archived')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE apps ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid());
$$;

CREATE OR REPLACE FUNCTION claim_admin()
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  became boolean;
BEGIN
  INSERT INTO admins (user_id)
  SELECT auth.uid()
  WHERE NOT EXISTS (SELECT 1 FROM admins)
    AND auth.uid() IS NOT NULL
  ON CONFLICT (user_id) DO NOTHING;
  SELECT EXISTS (SELECT 1 FROM admins WHERE user_id = auth.uid()) INTO became;
  RETURN became;
END;
$$;

REVOKE EXECUTE ON FUNCTION is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION claim_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION claim_admin() TO authenticated;

GRANT SELECT ON apps TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON apps TO authenticated;
GRANT INSERT ON messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON messages TO authenticated;

DROP POLICY IF EXISTS "Published apps are readable by everyone" ON apps;
CREATE POLICY "Published apps are readable by everyone"
ON apps FOR SELECT
TO anon, authenticated
USING (status = 'published' OR is_admin());

DROP POLICY IF EXISTS "Admins can insert apps" ON apps;
CREATE POLICY "Admins can insert apps"
ON apps FOR INSERT
TO authenticated
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can update apps" ON apps;
CREATE POLICY "Admins can update apps"
ON apps FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (is_admin());

DROP POLICY IF EXISTS "Admins can delete apps" ON apps;
CREATE POLICY "Admins can delete apps"
ON apps FOR DELETE
TO authenticated
USING (is_admin());

DROP POLICY IF EXISTS "Anyone can submit a message" ON messages;
CREATE POLICY "Anyone can submit a message"
ON messages FOR INSERT
TO anon, authenticated
WITH CHECK (status = 'new');

DROP POLICY IF EXISTS "Admins can read messages" ON messages;
CREATE POLICY "Admins can read messages"
ON messages FOR SELECT
TO authenticated
USING (is_admin());

DROP POLICY IF EXISTS "Admins can update messages" ON messages;
CREATE POLICY "Admins can update messages"
ON messages FOR UPDATE
TO authenticated
USING (is_admin())
WITH CHECK (status IN ('new','archived'));

DROP POLICY IF EXISTS "Admins can delete messages" ON messages;
CREATE POLICY "Admins can delete messages"
ON messages FOR DELETE
TO authenticated
USING (is_admin());

CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS apps_set_updated_at ON apps;
CREATE TRIGGER apps_set_updated_at
BEFORE UPDATE ON apps
FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

CREATE INDEX IF NOT EXISTS apps_status_idx ON apps (status);
CREATE INDEX IF NOT EXISTS apps_category_idx ON apps (category);

INSERT INTO apps (slug, title, tagline, description, category, version, download_url, tags, status, featured) VALUES
('nitin-os', 'Nitin-OS', 'A hardened Linux-based operating system built for security operations.', 'Nitin-OS is Nitin''s flagship build: a custom Linux distribution preloaded with a curated offensive and defensive security toolset, privacy hardening out of the box, and a slick tiling desktop. Every package is verified against checksums and the image is reproducible.', 'os', '3.2.1', 'https://example.com/downloads/nitin-os-3.2.1.iso', ARRAY['linux','os','hardening','forensics'], 'published', true),
('packet-sniffer-pro', 'Packet Sniffer Pro', 'Real-time network traffic analysis with protocol decode.', 'A cross-platform packet capture and analysis tool with live protocol decoding, flow tracking, and suspicious-traffic heuristics. Built for learning network security and auditing your own lab traffic.', 'tool', '2.4.0', 'https://example.com/downloads/packet-sniffer-pro.zip', ARRAY['network','analysis','pcap'], 'published', true),
('cipherquest', 'CipherQuest', 'A puzzle-adventure game about breaking classical ciphers.', 'CipherQuest drops you into a spy story where every door is locked behind a cipher. Caesar, Vigenere, Enigma-style rotors — you crack them all to uncover the finale. Great for beginners in cryptanalysis.', 'game', '1.6.2', 'https://example.com/downloads/cipherquest.zip', ARRAY['game','cryptography','puzzle'], 'published', true),
('vulnscanner-x', 'VulnScanner X', 'Automated vulnerability scanner with prioritized reporting.', 'Point it at your home lab or CTF target and get a ranked list of vulnerabilities with remediation hints. Combines signature checks with lightweight banner grabbing. Educational use only.', 'tool', '4.1.0', 'https://example.com/downloads/vulnscanner-x.zip', ARRAY['scanning','vulnerabilities','audit'], 'published', true),
('firewall-sentinel', 'Firewall Sentinel', 'Desktop firewall monitor with live connection map.', 'Firewall Sentinel visualizes every inbound and outbound connection on your machine, flags new listeners, and lets you build quick block rules from a clean dark dashboard.', 'tool', '1.9.3', 'https://example.com/downloads/firewall-sentinel.zip', ARRAY['firewall','network','monitoring'], 'published', true),
('ghost-in-the-shell', 'Ghost in the Shell', 'A stealth-action terminal hacking game.', 'A terminal-based hacking sim where you pivot through a fictional corporate network, avoid IDS triggers, and exfiltrate data before the trace completes. Purely fictional, fully fun.', 'game', '2.0.0', 'https://example.com/downloads/ghost-in-the-shell.zip', ARRAY['game','terminal','hacking-sim'], 'published', true),
('password-forge', 'Password Forge', 'Audits password strength and generates crack-resistant passphrases.', 'Password Forge scores password lists against common attack models (dictionary, mask, markov) and generates memorable-but-strong passphrases. Runs fully offline.', 'tool', '3.0.5', 'https://example.com/downloads/password-forge.zip', ARRAY['passwords','generator','audit'], 'published', false),
('forensic-imager', 'Forensic Imager', 'Create and verify disk images with chain-of-custody logs.', 'A lightweight imaging tool that produces E01 and raw images, computes hashes on the fly, and records a tamper-evident acquisition log. Used in Nitin''s digital forensics workflow.', 'project', '2.2.0', 'https://example.com/downloads/forensic-imager.zip', ARRAY['forensics','imaging','dfir'], 'published', true),
('phishguard-trainer', 'PhishGuard Trainer', 'A browser game that trains you to spot phishing emails.', 'Swipe through realistic (synthetic) emails and decide: legit or phish? Scores you on sender headers, link inspection, and urgency cues. Perfect for security awareness training.', 'game', '1.3.1', 'https://example.com/downloads/phishguard-trainer.zip', ARRAY['game','phishing','awareness'], 'published', false),
('loghound', 'LogHound', 'SIEM-lite for home labs: parse, correlate, alert.', 'LogHound ingests syslog and auth logs, applies correlation rules, and raises alerts in a clean timeline view. Built for people running their own mini-SOC at home.', 'project', '0.9.8', 'https://example.com/downloads/loghound.zip', ARRAY['siem','logs','detection'], 'published', false)
ON CONFLICT (slug) DO NOTHING;
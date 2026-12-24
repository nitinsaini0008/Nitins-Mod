# Project memory

## Product intent & audience

- "Nitin's Mod" — personal hub for Nitin Kumar Saini hosting cybersecurity projects, games, cyber tools, and Nitin-OS with one-click access.
- Audience: visitors browsing/downloading builds; owner (Nitin) managing listings and messages via an admin panel.
- Pages: Home, Downloads (filterable listing), App detail, Request, Contact, Report, About, Admin panel.
- Sign in is intentionally hidden — owner login only via `/admin`; "Admin" link appears in the header only when the owner is logged in.
- Home is simplified (per owner request); hamburger menu provides category navigation.
- Owner does not want deploys/publishing done unprompted ("Do not publish").
- Header/nav expectations: simple top nav, categories menu above cards, Instagram/LinkedIn links only (no Telegram), Cloud Storage references kept.

## Brand personality & voice

- Cybersecurity/hacker ethos with premium, polished feel — capable and serious, not gimmicky.
- "Fair-use security" framing on the About page; owner-voiced storytelling.
- Messaging emphasizes "one-click access" and an "arsenal" of tools.

## Visual design & UX direction

- Dark petrol-navy base with electric cyan accents; premium dark theme applied via Tailwind.
- Lucide React icons for logos/icons; custom composed UI (no external UI theme packages).
- Listing covers are designed cover-photo style banners, full-width on cards and detail pages (taller on detail). Category label above, project name below.
- Two special covers matched by slug OR title (dash/space-insensitive), never the generic emoji/icon fallback:
  - Nitin-OS: golden crown emblem above "Nitin-OS" in large gold-to-white shimmering letters, dark premium background, warm golden glow, sparkles, float, drifting gradient, shine sweep. No package icon, no pink, no monogram.
  - Kali Linux Simulator: cyan-blue dragon emblem, "Kali Linux Simulator" in bold glowing blue-cyan letters, dark background with sparkles — visually distinct from Nitin-OS. No monogram.
- Cover animations implemented with CSS keyframes, all disabled under `prefers-reduced-motion`.
- Slide-in form panels used for admin listing create/edit.
- Forms (Request/Contact/Report) share a message-to-admin pattern with wording tailored per form type.
- Downloads listing supports category filters (Projects, Games, Cyber Tools, Nitin-OS) plus live search by name/tag.
- Home: hero with pitch, quick category links, featured builds, latest drops.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind CSS, react-router, Supabase for persistence (listings, messages, auth).
- Listings stored in DB with category, version, tags, description, download URL, cover image URL, publish/feature flags; seeded with sample listings incl. Nitin-OS and Kali Linux Simulator.
- Actual DB slugs are `nitinos` and `kalilinuxsimulator` (no dashes) — cover logic must match slug/title leniently; hyphenated slug checks caused fallback icons to show previously.
- Admin model: `admins` table with no public policies (read only via guarded RPC helpers); `claim_admin` function lets the first signed-up user claim site ownership once, after which it can never be claimed again — intentional design accepted despite linter warnings.
- Anyone can sign up (email/password) but admin access is separate from accounts; UI hides sign-in entry points by design.
- Admin inbox supports review, archive, delete of incoming messages; admin can create/edit/publish/unpublish/feature/delete listings.
- File uploads not implemented — covers and download links are URLs only; downloads point to externally hosted files.
- Path alias `@/` for project modules; Lucide for icons; no extra UI/icon packages.

## Open questions & assumptions

- Where will actual download files and cover images be hosted? No upload/storage layer yet ("Cloud Storage" is referenced in UI but backing storage unconfirmed).
- Email/password auth only — no social login or password recovery flows confirmed.
- Message/email notifications for inbox items not addressed.
- Whether Nitin has completed the one-time admin ownership claim.
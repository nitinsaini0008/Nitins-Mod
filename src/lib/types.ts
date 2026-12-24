export const OWNER_EMAIL = 'nitinsainiboy8000@gmail.com';

export const SITE = {
  name: "Nitin's Mod",
  tagline: 'Premium Features, Unlocked for Everyone',
  founder: 'Nitin Kumar Saini',
  email: OWNER_EMAIL,
  socials: {
    instagram: 'https://instagram.com/tech.with.nitin',
    github: 'https://github.com/nitinsaini0008',
    linkedin: 'https://www.linkedin.com/in/nitin-kumar-saini-8abb87364/',
  },
} as const;

export type Category =
  | 'android-apps'
  | 'android-games'
  | 'pc-software'
  | 'pc-games'
  | 'cybersecurity-tools'
  | 'networking-tools'
  | 'productivity'
  | 'education'
  | 'entertainment'
  | 'photo-video-editing'
  | 'utilities'
  | 'open-source'
  | 'other';

export const CATEGORIES: { slug: Category; label: string }[] = [
  { slug: 'android-apps', label: 'Android Apps' },
  { slug: 'android-games', label: 'Android Games' },
  { slug: 'pc-software', label: 'PC Software' },
  { slug: 'pc-games', label: 'PC Games' },
  { slug: 'cybersecurity-tools', label: 'Cybersecurity Tools' },
  { slug: 'networking-tools', label: 'Networking Tools' },
  { slug: 'productivity', label: 'Productivity' },
  { slug: 'education', label: 'Education' },
  { slug: 'entertainment', label: 'Entertainment' },
  { slug: 'photo-video-editing', label: 'Photo/Video Editing' },
  { slug: 'utilities', label: 'Utilities' },
  { slug: 'open-source', label: 'Open-Source' },
  { slug: 'other', label: 'Other' },
];

export const CATEGORY_LABELS: Record<Category, string> = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c.label])
) as Record<Category, string>;

export type Platform = 'android' | 'windows' | 'linux' | 'mac' | 'web';

export const PLATFORMS: { slug: Platform; label: string }[] = [
  { slug: 'android', label: 'Android' },
  { slug: 'windows', label: 'Windows' },
  { slug: 'linux', label: 'Linux' },
  { slug: 'mac', label: 'macOS' },
  { slug: 'web', label: 'Web' },
];

export const PLATFORM_LABELS: Record<Platform, string> = Object.fromEntries(
  PLATFORMS.map((p) => [p.slug, p.label])
) as Record<Platform, string>;

export interface AppListing {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  description: string | null;
  category: Category;
  version: string | null;
  size: string | null;
  platform: Platform[];
  download_url: string | null;
  image_url: string | null;
  screenshots: string[];
  changelog: string | null;
  license: string | null;
  checksum: string | null;
  tags: string[];
  status: 'draft' | 'published';
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppStats {
  app_id: string;
  downloads_total: number;
  downloads_7d: number;
  rating_avg: number | null;
  rating_count: number;
}

export type MessageKind = 'request' | 'contact' | 'report';

export interface AppMessage {
  id: string;
  kind: MessageKind;
  name: string;
  email: string;
  subject: string | null;
  body: string;
  status: 'new' | 'archived';
  created_at: string;
}

export interface Comment {
  id: string;
  app_id: string;
  name: string | null;
  email: string | null;
  rating: number;
  body: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

/** Only https links may be rendered as clickable downloads. */
export function isSafeUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const cols = Object.keys(rows[0]);
  const escape = (v: unknown) => {
    const s = v === null || v === undefined ? '' : Array.isArray(v) ? v.join('; ') : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => escape(r[c])).join(','))].join('\n');
}

export function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  const csv = toCsv(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

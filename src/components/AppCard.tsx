import { Link } from 'react-router-dom';
import { Download, Star, Hourglass, HardDrive, Eye } from 'lucide-react';
import type { AppListing, AppStats } from '@/lib/types';
import { isSafeUrl } from '@/lib/types';
import { CategoryBadge } from '@/components/CategoryBadge';
import { CoverBanner } from '@/components/CoverBanner';

import { supabase } from '@/lib/supabase';export function AppCard({ app, stats }: { app: AppListing; stats?: AppStats }) {
  const hasLink = isSafeUrl(app.download_url); const isLive = String(app.platform || '').toLowerCase() === 'web' || app.slug === 'kalilinuxsimulator' || /kali/i.test(app.title);
  const hasRating = (stats?.rating_count ?? 0) > 0;
  const hasCover = isSafeUrl(app.image_url);

  return (
    <div className="card card-hover group flex flex-col overflow-hidden">
      <Link to={`/apps/${app.slug}`} className="relative block overflow-hidden">
        {hasCover ? (
          <img
            src={app.image_url!}
            alt={app.title}
            loading="lazy"
            className="w-full h-36 sm:h-40 object-cover opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
          />
        ) : (
          <CoverBanner app={app} />
        )}
        <span className="absolute top-3 left-3">
          <CategoryBadge category={app.category} />
        </span>
      </Link>

      <div className="p-5 flex flex-col gap-2.5 flex-1">
        <div className="flex-1">
          <Link to={`/apps/${app.slug}`}>
            <h3
              className="font-display font-semibold text-[15px] leading-snug group-hover:opacity-80 transition-opacity"
              style={{ color: 'var(--text-strong)' }}
            >
              {app.title}
            </h3>
          </Link>
          {app.tagline && (
            <p className="mt-1 text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-dim)' }}>
              {app.tagline}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono" style={{ color: 'var(--text-dim)' }}>
          {null}
          {app.size && (
            <span className="inline-flex items-center gap-1">
              <HardDrive size={11} />
              {app.size}
            </span>
          )}
          {null}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-auto" style={{ borderTop: '1px solid var(--border)' }}>
          {hasLink ? (
            <span className="text-[11px] font-mono" style={{ color: 'var(--text-dim)' }}>
              <a href={app.download_url!} target="_blank" rel="noreferrer" onClick={() => { supabase.from('download_events').insert({ app_id: app.id }).then(() => {}); }} className="btn-primary !px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"><Download size={12} />{isLive ? 'Open Live Website' : 'Download'}</a>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: '#f59e0b' }}>
              <Hourglass size={12} />
              Coming Soon
            </span>
          )}
          <Link
            to={`/apps/${app.slug}`}
            className="btn-secondary !px-3.5 !py-1.5 !text-xs inline-flex items-center gap-1.5"
          >
            <Eye size={12} />
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AppCardGrid({ apps, stats }: { apps: AppListing[]; stats: Map<string, AppStats> }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {apps.map((app) => (
        <AppCard key={app.id} app={app} stats={stats.get(app.id)} />
      ))}
    </div>
  );
}

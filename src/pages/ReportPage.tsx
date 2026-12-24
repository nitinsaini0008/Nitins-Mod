import { useSearchParams } from 'react-router-dom';
import { Flag } from 'lucide-react';
import { MessageForm } from '@/components/MessageForm';
import { SITE } from '@/lib/types';

export function ReportPage() {
  const [params] = useSearchParams();
  const app = params.get('app');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <MessageForm
        kind="report"
        title={app ? `Report: ${app}` : 'Report broken or unsafe content'}
        subtitle="Found a dead link, a bug, or something that shouldn't be here? Report it and it will be reviewed. Copyright holders: use this form or the Copyright / Takedown page."
        subjectLabel={app ? `What's wrong with ${app}?` : 'What are you reporting?'}
        subjectPlaceholder="e.g. Download link is dead"
        bodyLabel="What happened?"
        bodyPlaceholder="Which listing, what's wrong, and (for takedowns) proof of ownership…"
        submitLabel="Submit report"
      />
      <div className="max-w-2xl mt-8 flex items-start gap-3 text-sm" style={{ color: 'var(--text-dim)' }}>
        <Flag size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <p>
          Urgent takedowns can also be emailed to{' '}
          <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a>.
        </p>
      </div>
    </div>
  );
}

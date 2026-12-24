import { useSearchParams } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { MessageForm } from '@/components/MessageForm';
import { SITE } from '@/lib/types';

export function RequestPage() {
  const [params] = useSearchParams();
  const app = params.get('app');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <MessageForm
        kind="request"
        title="Request an app"
        subtitle="Want something added to the hub? Tell Nitin what you're looking for — a modded app, a game, a PC tool — and it may show up in the catalog."
        subjectLabel="What are you requesting?"
        subjectPlaceholder={app ? `Update for ${app}` : 'e.g. A modded video editor for Android'}
        bodyLabel="Details"
        bodyPlaceholder="Describe what you need, the platform, and any must-have features…"
        submitLabel="Send request"
      />
      <div className="max-w-2xl mt-8 flex items-start gap-3 text-sm" style={{ color: 'var(--text-dim)' }}>
        <Mail size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <p>
          Requests are reviewed in order. You can also reach {SITE.founder} directly at{' '}
          <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a>.
        </p>
      </div>
    </div>
  );
}

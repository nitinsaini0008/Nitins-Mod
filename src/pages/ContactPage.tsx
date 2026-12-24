import { Mail } from 'lucide-react';
import { MessageForm } from '@/components/MessageForm';
import { SITE } from '@/lib/types';

export function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <MessageForm
        kind="contact"
        title="Get in touch"
        subtitle={`General questions, collaboration, or just saying hi — this goes straight to ${SITE.founder}.`}
        subjectLabel="Subject"
        subjectPlaceholder="e.g. Collaboration idea"
        bodyLabel="Message"
        bodyPlaceholder="What's on your mind?"
        submitLabel="Send message"
      />
      <div className="max-w-2xl mt-8 flex items-start gap-3 text-sm" style={{ color: 'var(--text-dim)' }}>
        <Mail size={16} className="shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
        <p>
          Prefer email? Write to{' '}
          <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a> or
          reach out on Telegram, Instagram, GitHub or LinkedIn — links are in the footer.
        </p>
      </div>
    </div>
  );
}

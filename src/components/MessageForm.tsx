import { useState, type FormEvent } from 'react';
import { supabase } from '@/lib/supabase';
import type { MessageKind } from '@/lib/types';

interface MessageFormProps {
  kind: MessageKind;
  title: string;
  subtitle: string;
  subjectLabel: string;
  subjectPlaceholder: string;
  bodyLabel: string;
  bodyPlaceholder: string;
  submitLabel: string;
  prefillSubject?: string;
}

type Status = 'idle' | 'sending' | 'sent' | 'error';

export function MessageForm({
  kind,
  title,
  subtitle,
  subjectLabel,
  subjectPlaceholder,
  bodyLabel,
  bodyPlaceholder,
  submitLabel,
  prefillSubject,
}: MessageFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(prefillSubject ?? '');
  const [body, setBody] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus('sending');
    const { error } = await supabase.from('messages').insert({
      kind,
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 200),
      subject: subject.trim().slice(0, 200) || null,
      body: body.trim().slice(0, 5000),
    });
    if (error) {
      setStatus('error');
      return;
    }
    setStatus('sent');
    setName('');
    setEmail('');
    setSubject('');
    setBody('');
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-strong)' }}>
        {title}
      </h1>
      <p className="mt-3 leading-relaxed" style={{ color: 'var(--text-dim)' }}>
        {subtitle}
      </p>

      {status === 'sent' ? (
        <div className="card mt-8 p-8 text-center" style={{ borderColor: 'rgba(59,130,246,0.4)' }}>
          <p className="font-display text-lg font-semibold" style={{ color: 'var(--accent)' }}>
            Message received
          </p>
          <p className="mt-2 text-sm" style={{ color: 'var(--text-dim)' }}>
            Thanks — it landed in the inbox. You'll hear back if a reply is needed.
          </p>
          <button onClick={() => setStatus('idle')} className="btn-secondary mt-6 !py-2 !text-xs">
            Send another
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card mt-8 p-6 sm:p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label htmlFor={`${kind}-name`} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Your name
              </label>
              <input
                id={`${kind}-name`}
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field"
                placeholder="Your name"
              />
            </div>
            <div>
              <label htmlFor={`${kind}-email`} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                Email
              </label>
              <input
                id={`${kind}-email`}
                required
                type="email"
                maxLength={200}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor={`${kind}-subject`} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
              {subjectLabel}
            </label>
            <input
              id={`${kind}-subject`}
              maxLength={200}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="input-field"
              placeholder={subjectPlaceholder}
            />
          </div>

          <div>
            <label htmlFor={`${kind}-body`} className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
              {bodyLabel}
            </label>
            <textarea
              id={`${kind}-body`}
              required
              rows={6}
              maxLength={5000}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="input-field resize-y"
              placeholder={bodyPlaceholder}
            />
          </div>

          {status === 'error' && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
              Something went wrong sending that. Check the fields and try again.
            </p>
          )}

          <button type="submit" disabled={status === 'sending'} className="btn-primary w-full sm:w-auto">
            {status === 'sending' ? 'Sending…' : submitLabel}
          </button>
        </form>
      )}
    </div>
  );
}

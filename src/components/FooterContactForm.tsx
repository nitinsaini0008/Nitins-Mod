import { useState, type FormEvent } from 'react';
import { Send, Loader2, Check } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export function FooterContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from('messages').insert({
      kind: 'contact',
      name: name.trim().slice(0, 120),
      email: email.trim().slice(0, 200),
      subject: 'Footer inquiry',
      body: body.trim().slice(0, 5000),
    });
    setBusy(false);
    if (error) return;
    setSent(true);
    setName('');
    setEmail('');
    setBody('');
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2.5">
      <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-strong)' }}>
        Contact / Inquiry
      </p>
      <input
        required
        value={name}
        onChange={(e) => setName(e.target.value)}
        maxLength={120}
        placeholder="Name"
        className="input-field !py-2 !text-xs"
      />
      <input
        required
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        maxLength={200}
        placeholder="Email"
        className="input-field !py-2 !text-xs"
      />
      <textarea
        required
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        maxLength={5000}
        placeholder="Message"
        className="input-field !py-2 !text-xs resize-none"
      />
      <button type="submit" disabled={busy} className="btn-primary w-full !py-2 !text-xs">
        {busy ? <Loader2 size={13} className="animate-spin" /> : sent ? <Check size={13} /> : <Send size={13} />}
        {sent ? 'Sent!' : 'Send'}
      </button>
    </form>
  );
}

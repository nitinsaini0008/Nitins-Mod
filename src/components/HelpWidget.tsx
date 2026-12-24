import { useState, type FormEvent } from 'react';
import { HelpCircle, X, Bot, Mail, Send, Loader2, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { SITE } from '@/lib/types';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

function aiReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes('download') || q.includes('link'))
    return 'Every listing has its own page — open it from Downloads and press the big Download button. No account needed. If a link is dead, use "Report broken/expired link" on that page.';
  if (q.includes('request'))
    return 'Use the Request App page (or the form right here in Message Owner) and Nitin will look into it.';
  if (q.includes('account') || q.includes('sign'))
    return 'You only need an account for Cloud Storage. Browsing and downloading are open to everyone.';
  if (q.includes('storage') || q.includes('cloud') || q.includes('upload'))
    return 'Cloud Storage gives every signed-in account a private personal folder with a real enforced quota — the page shows exactly how much you are using.';
  if (q.includes('safe') || q.includes('virus') || q.includes('malware'))
    return 'Listings are reviewed before publishing, checksums are provided where available, and only files the owner has permission to distribute are listed. Still, scan downloads before use.';
  if (q.includes('contact') || q.includes('email') || q.includes('owner'))
    return `Reach the owner at ${SITE.email}, on Instagram (${SITE.socials.instagram}) or LinkedIn (${SITE.socials.linkedin}).`;
  return "I can help with downloads, requesting apps, accounts, and Cloud Storage. For anything else, message the owner from the second tab or email " + SITE.email + '.';
}

export function HelpWidget() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'ai' | 'owner'>('ai');

  const [chat, setChat] = useState<ChatMsg[]>([
    { role: 'assistant', text: "Hi! I'm the Nitin's Mod helper. Ask me about downloads, requests, accounts, or Cloud Storage." },
  ]);
  const [input, setInput] = useState('');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  const sendChat = (e: FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text) return;
    setChat((c) => [...c, { role: 'user', text }]);
    setInput('');
    setTimeout(() => {
      setChat((c) => [...c, { role: 'assistant', text: aiReply(text) }]);
    }, 350);
  };

  const sendOwner = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.from('messages').insert({
      kind: 'contact',
      name: name.trim().slice(0, 120) || 'Help widget',
      email: email.trim().slice(0, 200),
      subject: 'Message from help widget',
      body: body.trim().slice(0, 5000),
    });
    setBusy(false);
    if (error) return;
    setSent(true);
    setName('');
    setEmail('');
    setBody('');
  };

  return (
    <>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Help"
        className="fixed bottom-5 right-5 z-[60] w-13 h-13 p-3.5 rounded-full text-white shadow-lg transition-transform hover:scale-110"
        style={{ background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)' }}
      >
        {open ? <X size={22} /> : <HelpCircle size={22} />}
      </button>

      {open && (
        <div
          className="fixed bottom-20 right-5 z-[60] w-[calc(100vw-2.5rem)] max-w-sm rounded-2xl overflow-hidden shadow-2xl"
          style={{ background: 'var(--surface-solid)', border: '1px solid var(--border)' }}
        >
          <div className="flex" style={{ borderBottom: '1px solid var(--border)' }}>
            {(
              [
                ['ai', 'AI Helper', <Bot key="b" size={14} />],
                ['owner', 'Message Owner', <Mail key="m" size={14} />],
              ] as const
            ).map(([key, label, icon]) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className="flex-1 px-4 py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                style={{
                  color: tab === key ? 'var(--accent)' : 'var(--text-dim)',
                  borderBottom: '2px solid',
                  borderBottomColor: tab === key ? 'var(--accent)' : 'transparent',
                }}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>

          {tab === 'ai' ? (
            <div>
              <div className="h-72 overflow-y-auto p-4 space-y-3">
                {chat.map((m, i) => (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className="max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed"
                      style={
                        m.role === 'user'
                          ? { background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)', color: '#fff' }
                          : { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)' }
                      }
                    >
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={sendChat} className="flex gap-2 p-3" style={{ borderTop: '1px solid var(--border)' }}>
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask a question…"
                  className="input-field !py-2 !text-xs flex-1"
                />
                <button type="submit" className="btn-primary !p-2.5 !rounded-xl" aria-label="Send">
                  <Send size={14} />
                </button>
              </form>
            </div>
          ) : (
            <div className="p-4">
              {sent ? (
                <div className="text-center py-8">
                  <p className="font-display font-semibold text-sm" style={{ color: 'var(--accent)' }}>
                    Message sent!
                  </p>
                  <p className="text-xs mt-2" style={{ color: 'var(--text-dim)' }}>
                    The owner will get back to you if needed.
                  </p>
                  <button onClick={() => setSent(false)} className="btn-secondary mt-4 !py-1.5 !text-xs">
                    Send another
                  </button>
                </div>
              ) : (
                <form onSubmit={sendOwner} className="space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--text-dim)' }}>
                    <User size={12} />
                    Goes straight to {SITE.email}
                  </div>
                  <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="Name (optional)" className="input-field !py-2 !text-xs" />
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="Email" className="input-field !py-2 !text-xs" />
                  <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={5000} placeholder="Your message…" className="input-field !py-2 !text-xs resize-none" />
                  <button type="submit" disabled={busy} className="btn-primary w-full !py-2 !text-xs">
                    {busy ? <Loader2 size={13} className="animate-spin" /> : <Send size={13} />}
                    Send to owner
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

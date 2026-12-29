import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, X, ShieldAlert, Briefcase, GraduationCap, Building2, FileText,
  BookOpen, Award, Wrench, ArrowRight, ChevronDown, CalendarDays, MapPin,
  Clock, ExternalLink, Sparkles, Snowflake, Sun, CloudRain, Wind, Flag, Zap,
} from 'lucide-react';
import { ITEMS, SECTIONS, JOB_FIELDS, COURSE_FIELDS, STATES, UPDATED, type PItem, type SectionKey } from '@/lib/portalData';

/* ── Auto seasonal/festival theme ─────────────────────────────── */
interface SeasonTheme { label: string; accent: string; accent2: string; particle: 'snow' | 'spark' | 'rain' | 'sun' | 'wind' | 'holi' | 'tricolor'; icon: React.ReactNode }

function seasonFor(d: Date): SeasonTheme {
  const m = d.getMonth() + 1, day = d.getDate();
  if ((m === 12 && day >= 20) || m === 1 || (m === 2 && day <= 15))
    return { label: 'Winter & Christmas', accent: '#60a5fa', accent2: '#a78bfa', particle: 'snow', icon: <Snowflake size={12} /> };
  if (m === 10 || m === 11) // Diwali season (Oct–Nov)
    return { label: 'Diwali Lights', accent: '#fbbf24', accent2: '#f97316', particle: 'spark', icon: <Sparkles size={12} /> };
  if (m === 3) // Holi
    return { label: 'Holi Colors', accent: '#f472b6', accent2: '#38bdf8', particle: 'holi', icon: <Sparkles size={12} /> };
  if (m === 8 && day >= 12 && day <= 18)
    return { label: 'Independence Day', accent: '#f97316', accent2: '#22c55e', particle: 'tricolor', icon: <Flag size={12} /> };
  if (m >= 6 && m <= 9)
    return { label: 'Monsoon', accent: '#38bdf8', accent2: '#34d399', particle: 'rain', icon: <CloudRain size={12} /> };
  if (m >= 4 && m <= 5)
    return { label: 'Summer Sunshine', accent: '#fbbf24', accent2: '#fb923c', particle: 'sun', icon: <Sun size={12} /> };
  return { label: 'Flowing Wind', accent: '#38bdf8', accent2: '#818cf8', particle: 'wind', icon: <Wind size={12} /> };
}

function Particles({ kind }: { kind: SeasonTheme['particle'] }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = ref.current!;
    const ctx = cv.getContext('2d')!;
    let raf = 0;
    const colors = kind === 'holi' ? ['#f472b6', '#38bdf8', '#facc15', '#4ade80'] : kind === 'tricolor' ? ['#f97316', '#ffffff', '#22c55e'] : [null];
    type P = { x: number; y: number; vy: number; vx: number; r: number; c: string | null; ph: number };
    const P: P[] = Array.from({ length: kind === 'rain' ? 90 : 45 }, () => ({
      x: Math.random() * cv.width, y: Math.random() * cv.height,
      vy: kind === 'rain' ? 7 + Math.random() * 5 : kind === 'sun' ? -0.2 : 0.4 + Math.random() * 1.2,
      vx: kind === 'wind' ? 1 + Math.random() * 1.5 : kind === 'rain' ? -0.6 : (Math.random() - 0.5) * 0.4,
      r: 1.5 + Math.random() * 2.5, c: colors.length ? colors[Math.floor(Math.random() * colors.length)] : null, ph: Math.random() * Math.PI * 2,
    }));
    const resize = () => { cv.width = cv.offsetWidth; cv.height = cv.offsetHeight; };
    resize();
    window.addEventListener('resize', resize);
    const draw = () => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (const p of P) {
        p.y += p.vy; p.x += p.vx; p.ph += 0.02;
        if (p.y > cv.height + 10) { p.y = -10; p.x = Math.random() * cv.width; }
        if (p.y < -10) p.y = cv.height + 10;
        if (p.x > cv.width + 10) p.x = -10;
        if (p.x < -10) p.x = cv.width + 10;
        ctx.globalAlpha = kind === 'rain' ? 0.35 : 0.55 + 0.3 * Math.sin(p.ph);
        ctx.fillStyle = p.c ?? '#ffffff';
        if (kind === 'rain') { ctx.fillRect(p.x, p.y, 1.2, 12); }
        else { ctx.beginPath(); ctx.arc(p.x + Math.sin(p.ph) * 8, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, [kind]);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 opacity-70" />;
}

/* ── Shared small UI ──────────────────────────────────────────── */
function Chip({ label, count, active, onClick }: { label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap"
      style={active
        ? { background: 'rgba(59,130,246,0.18)', borderColor: 'rgba(59,130,246,0.6)', color: '#93c5fd' }
        : { borderColor: 'var(--border)', color: 'var(--text-dim)' }}
    >
      {label}{count !== undefined && count > 0 && ` (${count})`}
    </button>
  );
}

function Pill({ text, color }: { text: string; color: string }) {
  return (
    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold" style={{ background: `${color}1f`, color, border: `1px solid ${color}55` }}>
      {text}
    </span>
  );
}

const sevColor = (s?: string) => (s === 'Critical' ? '#ef4444' : s === 'High' ? '#f97316' : s === 'Medium' ? '#eab308' : '#22c55e');

function fmt(d?: string) {
  if (!d || d === '—') return 'See official notice';
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/* ── Card + Detail ────────────────────────────────────────────── */
function Card({ it, onOpen }: { it: PItem; onOpen: (it: PItem) => void }) {
  const open = () => onOpen(it);
  return (
    <div className="card card-hover p-5 flex flex-col gap-2.5 cursor-pointer" onClick={open}>
      <div className="flex items-center gap-2 flex-wrap">
        {it.severity && <Pill text={it.severity} color={sevColor(it.severity)} />}
        {it.tag && <Pill text={it.tag} color="#60a5fa" />}
        {it.paid !== undefined && <Pill text={it.paid ? 'PAID' : 'FREE'} color={it.paid ? '#f59e0b' : '#22c55e'} />}
        {it.kind && <Pill text={it.kind} color="#a78bfa" />}
      </div>
      <h3 className="font-display font-semibold text-[15px] leading-snug" style={{ color: 'var(--text-strong)' }}>{it.title}</h3>
      {it.summary && <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-dim)' }}>{it.summary}</p>}
      {it.desc && !it.summary && <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-dim)' }}>{it.desc}</p>}
      <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono mt-auto pt-2" style={{ color: 'var(--text-dim)' }}>
        {it.date && <span className="inline-flex items-center gap-1"><CalendarDays size={11} />{fmt(it.date)}</span>}
        {it.source && <span>{it.source}</span>}
        {it.city && it.city !== 'Multiple' && <span className="inline-flex items-center gap-1"><MapPin size={11} />{it.city}</span>}
        {it.state && it.state !== 'All India' && <span>{it.state}</span>}
        {it.last && <span className="inline-flex items-center gap-1"><Clock size={11} />Last: {fmt(it.last)}</span>}
        {it.dur && <span className="inline-flex items-center gap-1"><Clock size={11} />{it.dur}</span>}
        {it.stipend && <span>{it.stipend}</span>}
        {it.amount && <span>{it.amount}</span>}
        {it.provider && <span>{it.provider}</span>}
        {it.step && <span>Step {it.step}</span>}
      </div>
      <span className="btn-secondary !py-1.5 !text-xs inline-flex items-center justify-center gap-1.5 mt-1">
        View Details <ArrowRight size={12} />
      </span>
    </div>
  );
}

function Detail({ it, onBack }: { it: PItem; onBack: () => void }) {
  const rows: [string, string | undefined][] = [
    ['Source / Board', it.source ?? it.board],
    ['Position', it.pos],
    ['City', it.city], ['State', it.state],
    ['Eligibility', it.elig],
    ['Vacancies', it.vac],
    ['Last date', it.last ? fmt(it.last) : it.last],
    ['Stipend', it.stipend],
    ['Duration', it.dur],
    ['Mode', it.mode],
    ['Level', it.level],
    ['Certificate', it.cert],
    ['Course type', it.paid !== undefined ? (it.paid ? 'PAID course' : 'FREE course') : undefined],
    ['Roadmap step', it.step ? `Step ${it.step}` : undefined],
    ['Amount', it.amount],
    ['Severity', it.severity],
    ['Scam type', it.tag],
    ['Date', it.date ? fmt(it.date) : undefined],
  ];
  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="btn-secondary !py-2 !text-xs mb-6">← Back to list</button>
      <div className="card p-6 sm:p-8">
        <div className="flex flex-wrap gap-2 mb-4">
          {it.severity && <Pill text={`${it.severity} severity`} color={sevColor(it.severity)} />}
          {it.tag && <Pill text={it.tag} color="#60a5fa" />}
          {it.paid !== undefined && <Pill text={it.paid ? 'PAID' : 'FREE'} color={it.paid ? '#f59e0b' : '#22c55e'} />}
          {it.kind && <Pill text={it.kind} color="#a78bfa" />}
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-strong)' }}>{it.title}</h2>
        {(it.summary || it.desc) && (
          <p className="mt-4 leading-relaxed whitespace-pre-line" style={{ color: 'var(--text)' }}>{it.summary ?? it.desc}</p>
        )}
        {it.tip && (
          <div className="mt-5 rounded-xl p-4 text-sm" style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.3)', color: 'var(--text)' }}>
            <span className="font-semibold" style={{ color: '#4ade80' }}>Stay safe: </span>{it.tip}
          </div>
        )}
        <div className="mt-6 grid sm:grid-cols-2 gap-3">
          {rows.filter(([, v]) => v && v !== '—').map(([k, v]) => (
            <div key={k} className="rounded-xl px-4 py-3" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <p className="text-[10px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-dim)' }}>{k}</p>
              <p className="text-sm mt-0.5" style={{ color: 'var(--text-strong)' }}>{v}</p>
            </div>
          ))}
        </div>
        {it.title.startsWith('Kali Linux') || it.title.startsWith('Nitin-OS') || it.internal ? (
          <Link to={it.internal ?? '/downloads'} className="btn-primary w-full mt-8">
            Open <ArrowRight size={15} />
          </Link>
        ) : (
          <a href={it.url} target="_blank" rel="noopener noreferrer" className="btn-primary w-full mt-8">
            {it.s === 'scam' ? 'Read original report' : it.paid !== undefined || it.s === 'courses' ? 'Open Official Course' : 'Apply / Open Official Page'}
            <ExternalLink size={15} />
          </a>
        )}
        <p className="mt-3 text-[11px] text-center" style={{ color: 'var(--text-dim)' }}>
          Always verify on the official portal before paying any fee. Figures marked “See official notice” are only confirmed there.
        </p>
      </div>
    </div>
  );
}

/* ── Section view with search + filters + Load More ───────────── */
const PAGE = 6;

function SectionView({ sKey, onOpen }: { sKey: SectionKey; onOpen: (it: PItem) => void }) {
  const all = useMemo(() => ITEMS.filter((i) => i.s === sKey), [sKey]);
  const [q, setQ] = useState('');
  const [field, setField] = useState('all');
  const [state, setState] = useState('all');
  const [city, setCity] = useState('all');
  const [kind, setKind] = useState('all');
  const [n, setN] = useState(PAGE);

  useEffect(() => { setQ(''); setField('all'); setState('all'); setCity('all'); setKind('all'); setN(PAGE); }, [sKey]);

  const isJob = sKey === 'govtjobs' || sKey === 'privatejobs' || sKey === 'internships';
  const fields = sKey === 'courses' ? COURSE_FIELDS : isJob ? JOB_FIELDS : [];
  const states = useMemo(() => Array.from(new Set(all.map((i) => i.state).filter(Boolean))) as string[], [all]);
  const cities = useMemo(
    () => Array.from(new Set(all.filter((i) => (state === 'all' || i.state === state)).map((i) => i.city).filter(Boolean))) as string[],
    [all, state]
  );
  const kinds = sKey === 'forms' ? ['Latest Forms', 'Admit Cards', 'Results'] : sKey === 'scholarships' ? ['Government', 'Private'] : [];

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return all.filter((i) => {
      if (field !== 'all' && i.tag !== i.tag) return false;
      if (field !== 'all' && i.tag !== field && i.field !== field) return false;
      if (state !== 'all' && i.state !== state) return false;
      if (city !== 'all' && i.city !== city) return false;
      if (kind !== 'all' && i.kind !== kind && (i as { kind2?: string }).kind2 !== kind) return false;
      if (!needle) return true;
      return `${i.title} ${i.desc ?? ''} ${i.summary ?? ''} ${i.tag ?? ''} ${i.provider ?? ''} ${i.pos ?? ''} ${i.city ?? ''} ${i.state ?? ''}`.toLowerCase().includes(needle);
    });
  }, [all, q, field, state, city, kind]);

  const shown = list.slice(0, n);

  return (
    <div>
      {/* search + filters */}
      <div className="flex flex-col gap-3 mb-5">
        <div className="relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-dim)' }} />
          <input value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE); }} placeholder={`Search ${SECTIONS.find((x) => x.key === sKey)?.label}…`} className="input-field !pl-10 !pr-10" aria-label="Search" />
          {q && <button onClick={() => setQ('')} aria-label="Clear" className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5" style={{ color: 'var(--text-dim)' }}><X size={14} /></button>}
        </div>
        {fields.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <Chip label="All fields" active={field === 'all'} onClick={() => { setField('all'); setN(PAGE); }} />
            {fields.map((f) => (
              <Chip key={f} label={f} count={all.filter((i) => i.tag === f || i.field === f).length} active={field === f} onClick={() => { setField(f); setN(PAGE); }} />
            ))}
          </div>
        )}
        {kinds.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {kinds.map((k) => <Chip key={k} label={k} active={kind === k} onClick={() => { setKind(k); setN(PAGE); }} />)}
          </div>
        )}
        {isJob && (
          <div className="flex flex-wrap gap-3">
            <select value={state} onChange={(e) => { setState(e.target.value); setCity('all'); setN(PAGE); }} className="input-field !w-auto !py-2 !text-xs" aria-label="State">
              <option value="all">All states</option>
              {states.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select value={city} onChange={(e) => { setCity(e.target.value); setN(PAGE); }} className="input-field !w-auto !py-2 !text-xs" aria-label="City" disabled={state === 'all'}>
              <option value="all">{state === 'all' ? 'Select state first' : 'All cities'}</option>
              {cities.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        )}
      </div>

      <p className="text-xs font-mono mb-4" style={{ color: 'var(--text-dim)' }}>{list.length} listing{list.length === 1 ? '' : 's'} · latest first</p>

      {shown.length === 0 ? (
        <div className="card p-10 text-center">
          <p className="font-display font-semibold" style={{ color: 'var(--text-strong)' }}>Nothing matches yet</p>
          <p className="text-sm mt-2" style={{ color: 'var(--text-dim)' }}>Try clearing the search or filters. This section refreshes daily.</p>
        </div>
      ) : (
        <>
          {sKey === 'scam' && q === '' && field === 'all' && (
            <div className="card p-6 sm:p-8 mb-6 cursor-pointer" style={{ borderColor: 'rgba(239,68,68,0.4)' }} onClick={() => onOpen(shown[0])}>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Pill text={`LATEST · ${fmt(shown[0].date)}`} color="#ef4444" />
                {shown[0].source && <Pill text={shown[0].source} color="#f97316" />}
                {shown[0].severity && <Pill text={shown[0].severity} color={sevColor(shown[0].severity)} />}
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold" style={{ color: 'var(--text-strong)' }}>{shown[0].title}</h3>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-dim)' }}>{shown[0].summary}</p>
              {shown[0].tip && <p className="mt-3 text-xs" style={{ color: '#4ade80' }}>Stay safe: {shown[0].tip}</p>}
              <span className="btn-secondary !py-1.5 !text-xs inline-flex items-center gap-1.5 mt-4">Read full alert <ArrowRight size={12} /></span>
            </div>
          )}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {shown.slice(sKey === 'scam' && q === '' && field === 'all' ? 1 : 0).map((it) => (
              <Card key={it.id} it={it} onOpen={onOpen} />
            ))}
          </div>
          {n < list.length && (
            <div className="flex justify-center mt-8">
              <button onClick={() => setN(n + PAGE)} className="btn-secondary">Load more ({list.length - n} left)</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ── Portal page ──────────────────────────────────────────────── */
const ICONS: Record<SectionKey, React.ReactNode> = {
  scam: <ShieldAlert size={18} />, govtjobs: <Briefcase size={18} />, internships: <GraduationCap size={18} />,
  privatejobs: <Building2 size={18} />, forms: <FileText size={18} />, courses: <BookOpen size={18} />,
  scholarships: <Award size={18} />, tools: <Wrench size={18} />,
};
const GRADS: Record<SectionKey, string> = {
  scam: 'linear-gradient(135deg,#ef4444,#f97316)', govtjobs: 'linear-gradient(135deg,#3b82f6,#06b6d4)',
  internships: 'linear-gradient(135deg,#22c55e,#14b8a6)', privatejobs: 'linear-gradient(135deg,#8b5cf6,#ec4899)',
  forms: 'linear-gradient(135deg,#f59e0b,#f97316)', courses: 'linear-gradient(135deg,#06b6d4,#3b82f6)',
  scholarships: 'linear-gradient(135deg,#eab308,#22c55e)', tools: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
};

export function PortalPage() {
  const [section, setSection] = useState<SectionKey | null>(null);
  const [open, setOpen] = useState<PItem | null>(null);
  const theme = useMemo(() => seasonFor(new Date()), []);

  useEffect(() => { window.scrollTo(0, 0); }, [section, open]);

  return (
    <div className="relative">
      <Particles kind={theme.particle} />
      {/* theme label */}
      <div className="fixed top-20 right-4 z-40 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono backdrop-blur-md"
        style={{ background: 'rgba(0,0,0,0.35)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}>
        {theme.icon} {theme.label} theme
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {!section ? (
          <>
            {/* 8 portal buttons ABOVE hero */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-12">
              {SECTIONS.map((s) => (
                <button key={s.key} onClick={() => { setSection(s.key); setOpen(null); }}
                  className="card card-hover p-4 flex flex-col items-start gap-2 text-left group">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ background: GRADS[s.key] }}>
                    {ICONS[s.key]}
                  </span>
                  <span className="font-display font-semibold text-sm" style={{ color: 'var(--text-strong)' }}>{s.label}</span>
                  <span className="text-[11px]" style={{ color: 'var(--text-dim)' }}>{s.sub}</span>
                </button>
              ))}
            </div>

            {/* hero */}
            <section className="text-center mb-16">
              <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono mb-7"
                style={{ background: 'rgba(59,130,246,0.1)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)' }}>
                <Zap size={13} /> Premium Features, Unlocked for Everyone
              </div>
              <h1 className="animate-fade-up font-display text-4xl sm:text-6xl font-bold leading-[1.1]" style={{ color: 'var(--text-strong)' }}>
                Welcome to <span className="gradient-text">Tech With Nitin</span>
              </h1>
              <p className="animate-fade-up max-w-xl mx-auto mt-5 text-lg" style={{ color: 'var(--text-dim)' }}>
                Jobs, internships, scholarships, courses, and daily cyber-fraud alerts — curated by Nitin Kumar Saini, all in one place.
              </p>
              <p className="animate-fade-up mt-4 text-xs font-mono inline-flex items-center gap-1.5" style={{ color: 'var(--text-dim)' }}>
                <CalendarDays size={12} /> Updated: {UPDATED} · Data refreshes daily
              </p>
            </section>

            {/* preview strips */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {SECTIONS.slice(0, 4).map((s) => {
                const items = ITEMS.filter((i) => i.s === s.key).slice(0, 2);
                return (
                  <div key={s.key} className="card p-5">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="w-8 h-8 rounded-lg flex items-center justify-center text-white" style={{ background: GRADS[s.key] }}>{ICONS[s.key]}</span>
                      <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-strong)' }}>{s.label}</p>
                    </div>
                    <div className="space-y-2">
                      {items.map((i) => (
                        <button key={i.id} onClick={() => { setSection(s.key); setOpen(i); }} className="block w-full text-left text-xs hover:opacity-80 line-clamp-1" style={{ color: 'var(--text-dim)' }}>
                          → {i.title}
                        </button>
                      ))}
                    </div>
                    <button onClick={() => setSection(s.key)} className="text-xs mt-3 font-medium inline-flex items-center gap-1" style={{ color: '#60a5fa' }}>
                      Open section <ArrowRight size={11} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        ) : open ? (
          <Detail it={open} onBack={() => setOpen(null)} />
        ) : (
          <>
            <button onClick={() => setSection(null)} className="btn-secondary !py-2 !text-xs mb-6">← All sections</button>
            <h1 className="font-display text-3xl font-bold mb-2" style={{ color: 'var(--text-strong)' }}>{SECTIONS.find((s) => s.key === section)!.label}</h1>
            <p className="text-sm mb-8 inline-flex items-center gap-1.5" style={{ color: 'var(--text-dim)' }}>
              <CalendarDays size={13} /> Updated: {UPDATED} · See official notice for any uncertain figure
            </p>
            <SectionView sKey={section} onOpen={setOpen} />
          </>
        )}
      </div>
    </div>
  );
}

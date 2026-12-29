import { Link, NavLink } from 'react-router-dom';
import {
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  Settings,
  Instagram,
  Github,
  Linkedin,
  Mail,
  LayoutGrid,
  Download,
  FolderOpen,
  CloudUpload,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { FooterContactForm } from '@/components/FooterContactForm';
import { HelpWidget } from '@/components/HelpWidget';
import { useTheme } from '@/context/ThemeContext';
import { SITE } from '@/lib/types';

const NAV_ITEMS = [
  
  { to: '/downloads', label: 'All Downloads', icon: Download },
  { to: '/request', label: 'Request App', icon: Mail },
  { to: '/about', label: 'About', icon: FolderOpen },
];

function NLogo({ size = 36 }: { size?: number }) {
  return (
    <span
      className="flex items-center justify-center rounded-xl font-display font-bold text-white shrink-0"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.55,
        background: 'linear-gradient(135deg, #3b82f6, #8b5cf6)',
        boxShadow: '0 4px 16px -4px rgba(59, 130, 246, 0.5)',
      }}
    >
      N
    </span>
  );
}

function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      className="p-2 rounded-xl transition-colors"
      style={{ color: 'var(--text-dim)' }}
      onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--accent)')}
      onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-dim)')}
    >
      {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
    </button>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const { isAdmin, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap transition-colors duration-200 ${
      isActive ? 'text-white' : ''
    }`;
  const linkStyle = (isActive: boolean) =>
    isActive
      ? { background: 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(139,92,246,0.25))', color: 'var(--text-strong)' }
      : { color: 'var(--text-dim)' };

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 backdrop-blur-xl" style={{ background: 'color-mix(in srgb, var(--bg) 80%, transparent)', borderBottom: '1px solid var(--border)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            <Link to="/" className="flex items-center gap-2.5 shrink-0">
              <NLogo />
              <span className="font-display font-bold text-lg text-white hidden sm:block" style={{ color: 'var(--text-strong)' }}>
                Tech With <span className="gradient-text">Nitin</span>
              </span>
            </Link>

            <nav className="hidden xl:flex items-center gap-0.5">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={navLinkClass}
                  style={(nav) => linkStyle(nav.isActive)}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>

            <div className="flex items-center gap-1">
              {null}
              <a
                href={SITE.socials.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="p-0.5 rounded-[10px] transition-transform hover:scale-105 block shrink-0"
                style={{ color: 'var(--text-dim)' }}
                title="Instagram"
                onMouseEnter={(e) => (e.currentTarget.style.color = '#e1306c')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-dim)')}
              >
                <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="igGrad" x1="0" y1="48" x2="48" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#feda75"/><stop offset="0.35" stopColor="#fa7e1e"/><stop offset="0.6" stopColor="#d62976"/><stop offset="0.85" stopColor="#962fbf"/><stop offset="1" stopColor="#4f5bd5"/></linearGradient></defs><rect width="48" height="48" rx="12" fill="url(#igGrad)"/><rect x="11" y="11" width="26" height="26" rx="8" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="24" cy="24" r="6.5" fill="none" stroke="#fff" strokeWidth="3"/><circle cx="33.5" cy="14.5" r="2.2" fill="#fff"/></svg>
              </a>
              <a
                href={SITE.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-0.5 rounded-[10px] transition-transform hover:scale-105 block shrink-0"
                style={{ color: 'var(--text-dim)' }}
                title="LinkedIn"
                onMouseEnter={(e) => (e.currentTarget.style.color = '#0a66c2')}
                onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-dim)')}
              >
                <svg width="36" height="36" viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="10" fill="#0a66c2"/><text x="24" y="34" textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="24" fontWeight="bold" fill="#fff">in</text></svg>
              </a>
              <a href="https://github.com/nitinsaini0008" target="_blank" rel="noopener noreferrer" title="GitHub" className="p-0.5 rounded-[10px] transition-transform hover:scale-105 block shrink-0"><span className="flex h-9 w-9 items-center justify-center rounded-[9px] bg-[#111111]"><Github size={23} color="#ffffff" /></span></a><ThemeToggle />
              {isAdmin && (
                <Link
                  to="/admin"
                  className="p-2 rounded-xl transition-colors"
                  style={{ color: 'var(--accent)' }}
                  title="Admin panel"
                >
                  <Settings size={18} />
                </Link>
              )}
              {isAdmin && (
                <button
                  onClick={() => signOut()}
                  className="p-2 rounded-xl transition-colors hidden sm:block"
                  style={{ color: 'var(--text-dim)' }}
                  title="Sign out"
                >
                  <LogOut size={18} />
                </button>
              )}
              <button
                className="xl:hidden p-2"
                style={{ color: 'var(--text)' }}
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>

        {mobileOpen && (
          <nav className="xl:hidden px-4 pb-4 space-y-1" style={{ borderTop: '1px solid var(--border)' }}>
            <div className="pt-3 grid grid-cols-1 gap-1">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={navLinkClass}
                  style={(nav) => linkStyle(nav.isActive)}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </NavLink>
              ))}
              {isAdmin && (
                <NavLink
                  to="/admin"
                  className={navLinkClass}
                  style={(nav) => linkStyle(nav.isActive)}
                  onClick={() => setMobileOpen(false)}
                >
                  Admin panel
                </NavLink>
              )}
              {isAdmin && (
                <button
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                  }}
                  className="text-left px-3 py-2 rounded-xl text-sm font-medium"
                  style={{ color: 'var(--text-dim)' }}
                >
                  Sign out
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>
      <HelpWidget />

      <footer style={{ borderTop: '1px solid var(--border)', background: 'var(--surface)' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <NLogo size={32} />
                <span className="font-display font-bold text-white" style={{ color: 'var(--text-strong)' }}>
                  Tech With <span className="gradient-text">Nitin</span>
                </span>
              </div>
              <p className="text-sm" style={{ color: 'var(--text-dim)' }}>
                {SITE.tagline}
              </p>
              <p className="text-xs mt-3" style={{ color: 'var(--text-dim)' }}>
                Curated by {SITE.founder}
              </p>
            </div>

            <FooterContactForm />

            <div>
              <p className="font-display font-semibold text-sm mb-3" style={{ color: 'var(--text-strong)' }}>
                Contact
              </p>
              <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 text-sm mb-2 hover:opacity-80" style={{ color: 'var(--text-dim)' }}>
                <Mail size={15} />
                {SITE.email}
              </a>
              <div className="flex items-center gap-2 mt-3">
                {null}
                {null}
                {null}
                {null}
              </div>
            </div>

            <div>
              <p className="font-display font-semibold text-sm mb-3" style={{ color: 'var(--text-strong)' }}>
                Legal
              </p>
              <div className="grid grid-cols-1 gap-1.5 text-sm">
                <Link to="/privacy" className="hover:opacity-70" style={{ color: 'var(--text-dim)' }}>Privacy Policy</Link>
                <Link to="/terms" className="hover:opacity-70" style={{ color: 'var(--text-dim)' }}>Terms of Use</Link>
                <Link to="/disclaimer" className="hover:opacity-70" style={{ color: 'var(--text-dim)' }}>Disclaimer</Link>
                <Link to="/copyright" className="hover:opacity-70" style={{ color: 'var(--text-dim)' }}>Copyright / Takedown</Link>
                <Link to="/report" className="hover:opacity-70" style={{ color: 'var(--text-dim)' }}>Report Content</Link>
                {null}
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 text-center text-xs" style={{ borderTop: '1px solid var(--border)', color: 'var(--text-dim)' }}>
            © {new Date().getFullYear()} {SITE.name}. All rights reserved. Only software the owner has
            permission to distribute is hosted here.
          </div>
        </div>
      </footer>
    </div>
  );
}

export { NLogo };

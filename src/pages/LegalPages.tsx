import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { SITE } from '@/lib/types';

function LegalShell({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="font-display text-3xl sm:text-4xl font-bold" style={{ color: 'var(--text-strong)' }}>
        {title}
      </h1>
      {updated && (
        <p className="text-xs font-mono mt-2" style={{ color: 'var(--text-dim)' }}>
          Last updated: {updated}
        </p>
      )}
      <div className="mt-8 space-y-6 leading-relaxed text-[15px]" style={{ color: 'var(--text)' }}>
        {children}
      </div>
      <div className="mt-10 card p-5 text-sm" style={{ color: 'var(--text-dim)' }}>
        Questions about this page? Email{' '}
        <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a> or use
        the <Link to="/contact" style={{ color: 'var(--accent)' }}>contact form</Link>.
      </div>
    </div>
  );
}

function H({ children }: { children: ReactNode }) {
  return (
    <h2 className="font-display font-semibold text-lg" style={{ color: 'var(--text-strong)' }}>
      {children}
    </h2>
  );
}

export function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="December 19, 2026">
      <p>
        {SITE.name} ("the site", "we") respects your privacy. This page explains what data the
        site collects and why.
      </p>
      <H>What we collect</H>
      <ul className="list-disc pl-5 space-y-2 text-[15px]">
        <li>
          <strong>Messages you send us.</strong> When you use the Request, Contact, or Report
          forms, we store the name, email, subject and message you provide, so we can reply and
          handle your request or takedown.
        </li>
        <li>
          <strong>Comments and ratings.</strong> If you post a comment or rating, we store the
          display name (optional), rating, and comment text. Comments are only published after
          moderation.
        </li>
        <li>
          <strong>Download clicks.</strong> When you press a download button, we record that a
          click happened (which listing and when). No account, IP address, or personal identity is
          attached to these counts in the public site.
        </li>
        <li>
          <strong>Theme preference.</strong> Your dark/light choice is saved locally in your
          browser only.
        </li>
      </ul>
      <H>What we don't do</H>
      <p>
        We don't sell your data, don't run advertising trackers, and don't require an account to
        download anything. Sign-in exists only for the site owner to manage listings.
      </p>
      <H>Data removal</H>
      <p>
        Want a message or comment removed? Email{' '}
        <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a> and it
        will be deleted.
      </p>
    </LegalShell>
  );
}

export function TermsPage() {
  return (
    <LegalShell title="Terms of Use" updated="December 19, 2026">
      <p>
        By using {SITE.name} you agree to these terms. If you don't agree, please don't use the
        site.
      </p>
      <H>Downloads</H>
      <p>
        All downloads link to files configured by the site owner (Google Drive, Telegram, GitHub
        Releases, or official sites). Use them at your own risk. Always scan downloads and verify
        checksums where provided. We are not liable for any damage or data loss caused by files
        obtained through the site.
      </p>
      <H>Acceptable use</H>
      <p>
        Don't attempt to break the site, spam the forms or comments, inflate download counts, or
        use the site to distribute malware. Accounts (owner only) abusing the platform will be
        removed.
      </p>
      <H>Comments</H>
      <p>
        Comments are moderated. We may reject or delete any comment that is spam, abusive, or
        off-topic without explanation.
      </p>
      <H>No warranty</H>
      <p>
        The site is provided "as is", without warranties of any kind. Listings, links, and counts
        may change or disappear at any time.
      </p>
    </LegalShell>
  );
}

export function DisclaimerPage() {
  return (
    <LegalShell title="Disclaimer" updated="December 19, 2026">
      <H>Distribution policy</H>
      <p>
        {SITE.name} only distributes software the owner has permission to share: the owner's own
        builds, open-source projects under their licenses, and files the rights holder has allowed
        to be hosted or linked. Nothing on this site is intended to infringe anyone's copyright.
      </p>
      <H>Trademarks</H>
      <p>
        All app names, games, and trademarks mentioned belong to their respective owners. The site
        is independent and not affiliated with, endorsed by, or sponsored by any of the app
        developers or companies referenced.
      </p>
      <H>Security tools</H>
      <p>
        Cybersecurity and networking tools listed here are provided for learning, defending, and
        administering systems you own or have permission to test. Using them against systems
        without authorization is illegal — you alone are responsible for how you use them.
      </p>
      <H>No guarantee of safety</H>
      <p>
        While checksums are provided where available and every listing is reviewed before
        publishing, we cannot guarantee third-party files are free of defects. Verify downloads
        before use.
      </p>
    </LegalShell>
  );
}

export function CopyrightPage() {
  return (
    <LegalShell title="Copyright / Takedown" updated="December 19, 2026">
      <p>
        {SITE.name} respects copyright. If you believe any listing infringes your rights, send a
        takedown notice and it will be actioned promptly.
      </p>
      <H>How to file a takedown</H>
      <p>Include all of the following in your notice:</p>
      <ul className="list-disc pl-5 space-y-2 text-[15px]">
        <li>The exact listing name or page URL on this site.</li>
        <li>A description of the work you own and proof of ownership (or authority to act).</li>
        <li>Your contact email so we can confirm and reply.</li>
        <li>A statement that you believe the use is unauthorized.</li>
      </ul>
      <H>Where to send it</H>
      <p>
        Use the <Link to="/report" style={{ color: 'var(--accent)' }}>report form</Link> (choose
        "Report broken or unsafe content") or email{' '}
        <a href={`mailto:${SITE.email}`} style={{ color: 'var(--accent)' }}>{SITE.email}</a> with
        the subject "Takedown".
      </p>
      <H>What happens next</H>
      <p>
        Valid requests are actioned within a reasonable time: the listing is unpublished while
        reviewed, and removed permanently if the claim checks out. We may contact you to verify
        details.
      </p>
      <p>
        Note: knowingly filing a false takedown claim may expose you to liability in your
        jurisdiction.
      </p>
    </LegalShell>
  );
}

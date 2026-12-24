import { Link } from 'react-router-dom';
import { Home, Download } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-28 text-center">
      <p className="font-display text-7xl font-bold gradient-text">404</p>
      <h1 className="font-display text-2xl font-bold mt-4" style={{ color: 'var(--text-strong)' }}>
        Page not found
      </h1>
      <p className="mt-3 text-sm" style={{ color: 'var(--text-dim)' }}>
        The page you're looking for doesn't exist or was moved.
      </p>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
        <Link to="/" className="btn-primary">
          <Home size={15} />
          Home
        </Link>
        <Link to="/downloads" className="btn-secondary">
          <Download size={15} />
          All downloads
        </Link>
      </div>
    </div>
  );
}

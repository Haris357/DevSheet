import Link from 'next/link';
import { FileQuestion, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center px-4">
      <div className="code-block max-w-md w-full">
        <div className="code-header">
          <div className="code-dot code-dot-red" />
          <div className="code-dot code-dot-yellow" />
          <div className="code-dot code-dot-green" />
          <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">404.tsx</span>
        </div>
        <div className="code-content text-center py-8">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-primary)] flex items-center justify-center">
            <FileQuestion className="w-8 h-8 text-[var(--text-muted)]" />
          </div>

          <h1 className="text-5xl font-mono font-bold text-[var(--accent)] mb-2">404</h1>
          <h2 className="text-lg font-mono font-semibold text-[var(--text-primary)] mb-4">Page Not Found</h2>

          <p className="text-[var(--text-secondary)] mb-8 text-sm leading-relaxed max-w-sm mx-auto">
            The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/"
              className="btn btn-primary"
            >
              <Home className="w-4 h-4" />
              Go Home
            </Link>
            <Link
              href="/"
              className="btn btn-secondary"
            >
              <Search className="w-4 h-4" />
              Search Developers
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

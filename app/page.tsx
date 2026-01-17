'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2, Trash2, Github, Settings, Terminal, Clock, GitCompare } from 'lucide-react';
import { getRecentSearches, addRecentSearch, clearRecentSearches } from '@/lib/recent-searches';
import { RecentSearch } from '@/lib/github-types';
import { getLanguageColor } from '@/lib/language-colors';
import SettingsModal from '@/components/settings-modal';
import { trackVisit, trackSearch } from '@/lib/analytics';
import EngagementStats from '@/components/engagement-stats';

const POPULAR_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'Go',
  'Rust',
  'C#',
  'Ruby',
];

export default function Home() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState<RecentSearch[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setRecentSearches(getRecentSearches());
    trackVisit();
  }, []);

  const handleSearch = useCallback((e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmedQuery = searchQuery.trim();
    if (trimmedQuery) {
      setIsSearching(true);
      addRecentSearch(trimmedQuery);
      trackSearch(trimmedQuery, 'user');
      router.push(`/profile?u=${encodeURIComponent(trimmedQuery)}`);
    }
  }, [searchQuery, router]);

  const handleLanguageSearch = (language: string) => {
    router.push(`/search?language=${encodeURIComponent(language.toLowerCase())}`);
  };

  const handleRecentClick = (username: string) => {
    setIsSearching(true);
    addRecentSearch(username);
    router.push(`/profile?u=${encodeURIComponent(username)}`);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const handleClearInput = () => {
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] flex flex-col">
      <main className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full px-4 py-16 md:py-24">
        {/* Hero Section */}
        <div className={`text-center mb-12 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {/* Logo */}
          <div className="inline-flex items-center justify-center mb-6">
            <div className="relative group">
              <div className="w-16 h-16 rounded-2xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] flex items-center justify-center transition-all duration-300 group-hover:border-[var(--accent)] group-hover:shadow-[var(--glow-accent)]">
                <Terminal className="w-8 h-8 text-[var(--accent)]" strokeWidth={1.5} />
              </div>
              <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[var(--success)] border-2 border-[var(--bg-primary)] animate-pulse" />
            </div>
          </div>

          <h1 className="text-5xl md:text-6xl font-mono font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Dev<span className="text-[var(--accent)]">Sheet</span>
          </h1>
          <p className="text-lg text-[var(--text-secondary)] max-w-md mx-auto">
            The cheat sheet for any developer
          </p>
        </div>

        {/* Search Card */}
        <div className={`code-block mb-10 transition-all duration-500 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {/* Code block header */}
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">search.sh</span>
          </div>

          {/* Search content */}
          <div className="code-content">
            <form onSubmit={handleSearch}>
              {/* Terminal prompt */}
              <div className="flex items-center gap-2 mb-4 text-sm text-[var(--text-muted)] font-mono">
                <span className="text-[var(--accent)]">$</span>
                <span>devsheet lookup</span>
                <span className="cursor" />
              </div>

              {/* Search input */}
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter GitHub username..."
                    className="input w-full pl-4 pr-10 py-4 font-mono text-base"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck="false"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={handleClearInput}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
                      aria-label="Clear input"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={!searchQuery.trim() || isSearching}
                  className="btn btn-primary flex-shrink-0 h-[54px] hover:!transform-none"
                >
                  {isSearching ? (
                    <Loader2 className="w-4 h-4 spin" />
                  ) : (
                    <>
                      <Search className="w-4 h-4" />
                      <span className="hidden sm:inline">Search</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Language Tags */}
        <div className={`mb-10 transition-all duration-500 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="text-center mb-4">
            <span className="text-xs text-[var(--text-muted)] uppercase tracking-widest font-medium">
              Browse by language
            </span>
          </div>

          <div className="flex flex-wrap justify-center gap-2">
            {POPULAR_LANGUAGES.map((language, index) => (
              <button
                key={language}
                onClick={() => handleLanguageSearch(language)}
                className="tag hover-lift"
                style={{ transitionDelay: `${index * 30}ms` }}
              >
                <span
                  className="tag-dot"
                  style={{ backgroundColor: getLanguageColor(language) }}
                />
                {language}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Searches */}
        {recentSearches.length > 0 && (
          <div className={`transition-all duration-500 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-medium text-[var(--text-muted)] uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3.5 h-3.5" />
                Recent Searches
              </h2>
              <button
                onClick={handleClearRecent}
                className="btn btn-ghost text-xs py-1 px-2"
              >
                <Trash2 className="w-3 h-3" />
                Clear
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {recentSearches.map((search) => (
                <button
                  key={search.username}
                  onClick={() => handleRecentClick(search.username)}
                  className="card px-4 py-2 card-glow"
                >
                  <span className="font-mono text-sm text-[var(--text-secondary)]">
                    @{search.username}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {recentSearches.length === 0 && (
          <div className={`text-center transition-all duration-500 delay-300 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
            <p className="text-sm text-[var(--text-subtle)]">
              Your recent searches will appear here
            </p>
          </div>
        )}

        {/* Engagement Stats */}
        <div className={`mt-12 pt-8 border-t border-[var(--border-primary)] transition-all duration-500 delay-400 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <EngagementStats />
        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-[var(--border-primary)]">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-[var(--text-muted)] text-xs">
            <div className="flex items-center gap-2 font-mono">
              <Terminal className="w-4 h-4 text-[var(--accent)]" />
              <span className="text-[var(--text-secondary)]">DevSheet</span>
            </div>
            <span className="hidden sm:inline text-[var(--border-secondary)]">•</span>
            <span>Powered by GitHub API</span>
            <span className="hidden sm:inline text-[var(--border-secondary)]">•</span>
            <button
              onClick={() => router.push('/compare')}
              className="flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
            >
              <GitCompare className="w-4 h-4" />
              Compare
            </button>
            <span className="hidden sm:inline text-[var(--border-secondary)]">•</span>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
            >
              <Github className="w-4 h-4" />
              GitHub
            </a>
            <span className="hidden sm:inline text-[var(--border-secondary)]">•</span>
            <button
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-1.5 hover:text-[var(--accent)] transition-colors"
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </div>
      </footer>

      {/* Settings Modal */}
      <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
    </div>
  );
}

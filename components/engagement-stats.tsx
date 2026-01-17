'use client';

import { useEffect, useState } from 'react';
import {
  Users,
  Search,
  Eye,
  TrendingUp,
  Activity,
  Clock,
  Code2,
  BarChart3,
} from 'lucide-react';
import { getDisplayStats, formatRelativeTime, trackVisit } from '@/lib/analytics';
import { formatNumber } from '@/lib/utils';
import { getLanguageColor } from '@/lib/language-colors';

interface DisplayStats {
  visitors: number;
  searches: number;
  profiles: number;
  todayVisits: number;
  topSearches: { query: string; count: number }[];
  topLanguages: { language: string; count: number }[];
  recentSearches: { value: string; timestamp: number }[];
}

export default function EngagementStats() {
  const [stats, setStats] = useState<DisplayStats | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    trackVisit();
    setStats(getDisplayStats());

    // Update stats every 30 seconds
    const interval = setInterval(() => {
      setStats(getDisplayStats());
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  if (!mounted || !stats) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-24 rounded-xl" />
        <div className="skeleton h-32 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Header */}
      <div className="flex items-center gap-2 text-[var(--text-muted)]">
        <BarChart3 className="w-4 h-4" />
        <span className="text-xs uppercase tracking-wider font-medium">Live Engagement</span>
        <span className="flex items-center gap-1 ml-auto text-[10px]">
          <span className="w-2 h-2 rounded-full bg-[var(--success)] animate-pulse" />
          Real-time
        </span>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="card p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-[var(--accent-bg)] flex items-center justify-center">
            <Users className="w-5 h-5 text-[var(--accent)]" />
          </div>
          <div className="font-mono font-bold text-xl text-[var(--text-primary)]">
            {formatNumber(stats.visitors)}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wide">
            Unique Visitors
          </div>
        </div>

        <div className="card p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-[var(--syntax-string)]/10 flex items-center justify-center">
            <Search className="w-5 h-5 text-[var(--syntax-string)]" />
          </div>
          <div className="font-mono font-bold text-xl text-[var(--text-primary)]">
            {formatNumber(stats.searches)}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wide">
            Total Searches
          </div>
        </div>

        <div className="card p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-[var(--syntax-keyword)]/10 flex items-center justify-center">
            <Eye className="w-5 h-5 text-[var(--syntax-keyword)]" />
          </div>
          <div className="font-mono font-bold text-xl text-[var(--text-primary)]">
            {formatNumber(stats.profiles)}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wide">
            Profile Views
          </div>
        </div>

        <div className="card p-4 text-center">
          <div className="w-10 h-10 mx-auto mb-2 rounded-lg bg-[var(--warning)]/10 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-[var(--warning)]" />
          </div>
          <div className="font-mono font-bold text-xl text-[var(--text-primary)]">
            {formatNumber(stats.todayVisits)}
          </div>
          <div className="text-[10px] text-[var(--text-muted)] uppercase tracking-wide">
            Today's Visits
          </div>
        </div>
      </div>

      {/* Trending Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Searched Users */}
        <div className="code-block">
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">top-users.json</span>
          </div>
          <div className="code-content">
            <div className="flex items-center gap-2 mb-3 text-[var(--text-secondary)]">
              <Activity className="w-4 h-4" />
              <span className="text-xs font-medium">Trending Searches</span>
            </div>
            {stats.topSearches.length > 0 ? (
              <div className="space-y-2">
                {stats.topSearches.map((search, index) => (
                  <div
                    key={search.query}
                    className="flex items-center justify-between py-1.5 px-2 rounded bg-[var(--bg-tertiary)]/50"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[var(--text-subtle)] font-mono w-4">
                        {index + 1}.
                      </span>
                      <span className="text-sm text-[var(--text-primary)] font-mono">
                        @{search.query}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {search.count}x
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-subtle)] text-center py-4">
                No searches yet. Be the first!
              </p>
            )}
          </div>
        </div>

        {/* Top Languages */}
        <div className="code-block">
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">languages.json</span>
          </div>
          <div className="code-content">
            <div className="flex items-center gap-2 mb-3 text-[var(--text-secondary)]">
              <Code2 className="w-4 h-4" />
              <span className="text-xs font-medium">Popular Languages</span>
            </div>
            {stats.topLanguages.length > 0 ? (
              <div className="space-y-2">
                {stats.topLanguages.map((lang, index) => (
                  <div
                    key={lang.language}
                    className="flex items-center justify-between py-1.5 px-2 rounded bg-[var(--bg-tertiary)]/50"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-[var(--text-subtle)] font-mono w-4">
                        {index + 1}.
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: getLanguageColor(lang.language) }}
                      />
                      <span className="text-sm text-[var(--text-primary)]">
                        {lang.language}
                      </span>
                    </div>
                    <span className="text-xs text-[var(--text-muted)] font-mono">
                      {lang.count}x
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-[var(--text-subtle)] text-center py-4">
                Browse languages to see trends
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {stats.recentSearches.length > 0 && (
        <div className="code-block">
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">activity.log</span>
          </div>
          <div className="code-content">
            <div className="flex items-center gap-2 mb-3 text-[var(--text-secondary)]">
              <Clock className="w-4 h-4" />
              <span className="text-xs font-medium">Recent Activity</span>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {stats.recentSearches.map((activity, index) => (
                <div
                  key={`${activity.value}-${activity.timestamp}`}
                  className="flex items-center justify-between py-1 text-sm"
                >
                  <span className="text-[var(--text-secondary)] font-mono truncate">
                    <span className="text-[var(--syntax-keyword)]">search</span>
                    <span className="text-[var(--text-subtle)]">(</span>
                    <span className="text-[var(--syntax-string)]">"{activity.value}"</span>
                    <span className="text-[var(--text-subtle)]">)</span>
                  </span>
                  <span className="text-[10px] text-[var(--text-subtle)] ml-2 flex-shrink-0">
                    {formatRelativeTime(activity.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

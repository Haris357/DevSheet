'use client';

import { useSearchParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import {
  ArrowLeft,
  MapPin,
  Users,
  AlertCircle,
  RefreshCw,
  Search,
  Star,
  BarChart3,
} from 'lucide-react';
import { fetcher } from '@/lib/github-api';
import { getLanguageColor } from '@/lib/language-colors';
import { formatNumber } from '@/lib/utils';
import { SearchResults, GitHubUser, GitHubRepo } from '@/lib/github-types';
import { useEffect, useState, Suspense } from 'react';
import { trackSearch, trackVisit } from '@/lib/analytics';
import EngagementStats from '@/components/engagement-stats';

interface UserCardData {
  user: GitHubUser;
  topLanguages: string[];
  totalStars: number;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const language = searchParams.get('language');
  const location = searchParams.get('location');
  const [usersData, setUsersData] = useState<UserCardData[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    trackVisit();
    // Track the language search
    if (language) {
      trackSearch(language, 'language');
    }
  }, [language]);

  // Build search query
  const searchQuery = language
    ? `https://api.github.com/search/users?q=language:${encodeURIComponent(language)}${location ? `+location:${encodeURIComponent(location)}` : ''}&per_page=30`
    : null;

  const { data: searchResults, error, isLoading } = useSWR<SearchResults>(
    searchQuery,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    if (searchResults?.items && searchResults.items.length > 0) {
      setLoadingUsers(true);
      Promise.all(
        searchResults.items.slice(0, 20).map(async (item) => {
          try {
            const [user, repos]: [GitHubUser, GitHubRepo[]] = await Promise.all([
              fetcher(`https://api.github.com/users/${item.login}`),
              fetcher(`https://api.github.com/users/${item.login}/repos?per_page=100&sort=updated`),
            ]);

            const languageCounts: Record<string, number> = {};
            let totalStars = 0;

            repos.forEach((repo) => {
              if (repo.language) {
                languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
              }
              totalStars += repo.stargazers_count;
            });

            const topLanguages = Object.entries(languageCounts)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 3)
              .map(([lang]) => lang);

            return { user, topLanguages, totalStars };
          } catch {
            return null;
          }
        })
      ).then((results) => {
        setUsersData(results.filter((r): r is UserCardData => r !== null));
        setLoadingUsers(false);
      });
    } else if (searchResults?.items?.length === 0) {
      setUsersData([]);
      setLoadingUsers(false);
    }
  }, [searchResults]);

  // Update page title
  useEffect(() => {
    if (language) {
      const capitalizedLanguage = language.charAt(0).toUpperCase() + language.slice(1);
      document.title = `${capitalizedLanguage} Developers | DevSheet`;
    }
  }, [language]);

  // Error state
  if (error) {
    const isRateLimited = error.message?.includes('rate limit');

    return (
      <div className="min-h-screen bg-[var(--bg-primary)] flex items-center justify-center px-4">
        <div className="code-block max-w-md w-full fade-in">
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">error.log</span>
          </div>
          <div className="code-content text-center py-8">
            <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[var(--error)]/10 flex items-center justify-center">
              <AlertCircle className="w-7 h-7 text-[var(--error)]" />
            </div>
            <h1 className="text-xl font-mono font-bold text-[var(--text-primary)] mb-2">
              {isRateLimited ? 'Rate Limited' : 'Search Failed'}
            </h1>
            <p className="text-[var(--text-muted)] mb-6 text-sm">
              {isRateLimited
                ? 'GitHub API rate limit exceeded. Try again later or add a personal access token.'
                : 'Failed to fetch search results. Please try again.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push('/')}
                className="btn btn-primary"
              >
                Back to Home
              </button>
              <button
                onClick={() => window.location.reload()}
                className="btn btn-secondary"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (isLoading || loadingUsers || !searchResults) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <div className="max-w-6xl mx-auto px-4 py-8">
          <div className="skeleton h-6 w-28 mb-6" />
          <div className="mb-8">
            <div className="skeleton h-9 w-96 max-w-full mb-3" />
            <div className="skeleton h-5 w-48" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="card p-4">
                <div className="flex gap-4 mb-3">
                  <div className="skeleton w-14 h-14 rounded-full flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-5 w-32" />
                    <div className="skeleton h-4 w-24" />
                  </div>
                </div>
                <div className="skeleton h-4 w-full mb-2" />
                <div className="skeleton h-4 w-3/4 mb-3" />
                <div className="flex gap-2">
                  <div className="skeleton h-6 w-16 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                  <div className="skeleton h-6 w-14 rounded-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const capitalizedLanguage = language ? language.charAt(0).toUpperCase() + language.slice(1) : '';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        {/* Back button */}
        <button
          onClick={() => router.push('/')}
          className={`flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--accent)] mb-6 transition-all group ${mounted ? 'opacity-100' : 'opacity-0'}`}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" strokeWidth={1.5} />
          <span className="text-sm font-mono">cd ~</span>
        </button>

        {/* Header */}
        <div className={`mb-8 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <h1 className="text-2xl md:text-3xl font-mono font-bold text-[var(--text-primary)] mb-2">
            {capitalizedLanguage} <span className="text-[var(--accent)]">Developers</span>
          </h1>
          <p className="text-[var(--text-secondary)] flex items-center gap-2 text-sm">
            <Users className="w-4 h-4" />
            Found {formatNumber(searchResults.total_count)} developers
            {location && <span className="text-[var(--text-muted)]">in {location}</span>}
          </p>
        </div>

        {/* Results */}
        {usersData.length === 0 ? (
          <div className={`card text-center py-12 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <Search className="w-12 h-12 mx-auto mb-4 text-[var(--text-subtle)]" />
            <h2 className="text-lg font-mono font-semibold text-[var(--text-primary)] mb-2">No Results</h2>
            <p className="text-[var(--text-secondary)] text-sm">
              No developers found for {capitalizedLanguage}
              {location && ` in ${location}`}. Try a different search.
            </p>
          </div>
        ) : (
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            {usersData.map(({ user, topLanguages, totalStars }, index) => (
              <button
                key={user.id}
                onClick={() => router.push(`/profile?u=${encodeURIComponent(user.login)}`)}
                className="card p-4 text-left group card-glow"
                style={{ transitionDelay: `${index * 30}ms` }}
              >
                {/* User header */}
                <div className="flex gap-3 mb-3">
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="w-14 h-14 rounded-xl ring-2 ring-[var(--border-secondary)] flex-shrink-0 group-hover:ring-[var(--accent)] transition-all"
                    loading="lazy"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-mono font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent)] transition-colors">
                      {user.name || user.login}
                    </h3>
                    <p className="text-sm text-[var(--text-muted)] truncate">@{user.login}</p>
                    {totalStars > 0 && (
                      <div className="flex items-center gap-1 text-xs text-[var(--warning)] mt-1">
                        <Star className="w-3 h-3" fill="currentColor" strokeWidth={0} />
                        <span className="num">{formatNumber(totalStars)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bio */}
                {user.bio && (
                  <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2 leading-relaxed">
                    {user.bio}
                  </p>
                )}

                {/* Languages */}
                {topLanguages.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-3">
                    {topLanguages.map((lang) => (
                      <span
                        key={lang}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[var(--bg-tertiary)] text-[var(--text-secondary)] text-[10px] rounded"
                      >
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: getLanguageColor(lang) }}
                        />
                        {lang}
                      </span>
                    ))}
                  </div>
                )}

                {/* Location */}
                {user.location && (
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{user.location}</span>
                  </div>
                )}

                {/* Followers */}
                <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mt-2">
                  <Users className="w-3.5 h-3.5" strokeWidth={1.5} />
                  <span className="num font-mono">{formatNumber(user.followers)}</span>
                  <span>followers</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Engagement Stats Section */}
        <div className={`mt-12 pt-8 border-t border-[var(--border-primary)] transition-all duration-500 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <EngagementStats />
        </div>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg-primary)]">
          <div className="max-w-6xl mx-auto px-4 py-8">
            <div className="skeleton h-6 w-28 mb-6" />
            <div className="mb-8">
              <div className="skeleton h-9 w-96 max-w-full mb-3" />
              <div className="skeleton h-5 w-48" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(9)].map((_, i) => (
                <div key={i} className="card p-4">
                  <div className="flex gap-4 mb-3">
                    <div className="skeleton w-14 h-14 rounded-full flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="skeleton h-5 w-32" />
                      <div className="skeleton h-4 w-24" />
                    </div>
                  </div>
                  <div className="skeleton h-4 w-full mb-2" />
                  <div className="skeleton h-4 w-3/4" />
                </div>
              ))}
            </div>
          </div>
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}

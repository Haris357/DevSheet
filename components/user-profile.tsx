'use client';

import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import {
  MapPin,
  Building,
  Link as LinkIcon,
  Twitter,
  Calendar,
  Users,
  ArrowLeft,
  Star,
  GitFork,
  BookOpen,
  Code2,
  Copy,
  Check,
  ExternalLink,
  AlertCircle,
  RefreshCw,
  Terminal,
  Activity,
  BarChart3,
  Zap,
  Layers,
  GitCompare,
} from 'lucide-react';
import StatBox from '@/components/stat-box';
import LanguageBar from '@/components/language-bar';
import RepoCard from '@/components/repo-card';
import DeveloperInsights from '@/components/developer-insights';
import ExportPDF from '@/components/export-pdf';
import SocialCard from '@/components/social-card';
import TechStack from '@/components/tech-stack';
import {
  fetcher,
  calculateLanguageStats,
  generateSummary,
  getTopLanguage,
  calculateDeveloperAnalytics,
  GitHubOrg,
} from '@/lib/github-api';
import { formatNumber } from '@/lib/utils';
import { GitHubUser, GitHubRepo } from '@/lib/github-types';
import { useEffect, useState } from 'react';
import { addRecentSearch } from '@/lib/recent-searches';
import { cn } from '@/lib/utils';
import { trackProfileView, trackVisit } from '@/lib/analytics';

interface UserProfileClientProps {
  username: string;
}

export default function UserProfileClient({ username }: UserProfileClientProps) {
  const router = useRouter();
  const [repoFilter, setRepoFilter] = useState<'all' | 'stars' | 'recent'>('all');
  const [showAllRepos, setShowAllRepos] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mounted, setMounted] = useState(false);

  const { data: user, error: userError, isLoading: userLoading } = useSWR<GitHubUser>(
    username ? `https://api.github.com/users/${username}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { data: repos, error: reposError, isLoading: reposLoading } = useSWR<GitHubRepo[]>(
    username ? `https://api.github.com/users/${username}/repos?per_page=100&sort=updated` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const { data: orgs } = useSWR<GitHubOrg[]>(
    username ? `https://api.github.com/users/${username}/orgs` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    setMounted(true);
    trackVisit();
  }, []);

  useEffect(() => {
    if (user) {
      addRecentSearch(username);
      trackProfileView(username);
      document.title = `${user.name || user.login} | DevSheet`;
    }
  }, [user, username]);

  const handleCopyUsername = async () => {
    try {
      await navigator.clipboard.writeText(username);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied
    }
  };

  // Error state
  if (userError) {
    const isRateLimited = userError.message?.includes('rate limit');
    const isNotFound = userError.message?.includes('404') || userError.message?.includes('Not Found');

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
              {isNotFound ? '404: User Not Found' : isRateLimited ? 'Rate Limited' : 'Error'}
            </h1>
            <p className="text-[var(--text-muted)] mb-6 text-sm">
              {isNotFound
                ? `The GitHub user "${username}" doesn't exist.`
                : isRateLimited
                ? 'API rate limit exceeded. Add a token in settings.'
                : 'Something went wrong.'}
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push('/')}
                className="btn btn-primary"
              >
                Back to Home
              </button>
              {!isNotFound && (
                <button
                  onClick={() => window.location.reload()}
                  className="btn btn-secondary"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (userLoading || reposLoading || !user || !repos) {
    return (
      <div className="min-h-screen bg-[var(--bg-primary)]">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="skeleton h-5 w-28 mb-6" />
          <div className="card p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="skeleton w-24 h-24 md:w-28 md:h-28 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="skeleton h-7 w-48" />
                <div className="skeleton h-4 w-28" />
                <div className="skeleton h-4 w-full max-w-md" />
                <div className="flex flex-wrap gap-3 pt-2">
                  <div className="skeleton h-4 w-20" />
                  <div className="skeleton h-4 w-28" />
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-4 text-center">
                <div className="skeleton h-7 w-14 mx-auto mb-2" />
                <div className="skeleton h-3 w-16 mx-auto" />
              </div>
            ))}
          </div>
          <div className="card p-6 mb-6">
            <div className="skeleton h-5 w-28 mb-4" />
            <div className="space-y-2">
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-5/6" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="card p-4">
                <div className="skeleton h-5 w-36 mb-2" />
                <div className="skeleton h-4 w-full mb-1" />
                <div className="skeleton h-4 w-2/3 mb-3" />
                <div className="flex gap-3">
                  <div className="skeleton h-3 w-16" />
                  <div className="skeleton h-3 w-10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const languageStats = calculateLanguageStats(repos);
  const topLanguage = getTopLanguage(languageStats);
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const summary = generateSummary(user, repos, languageStats);
  const analytics = calculateDeveloperAnalytics(user, repos, languageStats);

  let filteredRepos = [...repos];
  if (repoFilter === 'stars') {
    filteredRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
  } else if (repoFilter === 'recent') {
    filteredRepos.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  } else {
    filteredRepos.sort((a, b) => b.stargazers_count - a.stargazers_count);
  }

  const displayedRepos = showAllRepos ? filteredRepos : filteredRepos.slice(0, 10);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <div className="max-w-5xl mx-auto px-4 py-6 md:py-8">
        {/* Back button */}
        <button
          onClick={() => router.push('/')}
          className={`flex items-center gap-2 text-[var(--text-muted)] hover:text-[var(--accent)] mb-6 transition-all group ${mounted ? 'opacity-100' : 'opacity-0'}`}
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" strokeWidth={1.5} />
          <span className="text-sm font-mono">cd ~</span>
        </button>

        {/* Profile Header - Code Editor Style */}
        <div className={`code-block mb-6 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="code-header">
            <div className="code-dot code-dot-red" />
            <div className="code-dot code-dot-yellow" />
            <div className="code-dot code-dot-green" />
            <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">{user.login}.json</span>
          </div>
          <div className="p-5 md:p-6">
            <div className="flex flex-col md:flex-row gap-5">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="relative group">
                  <img
                    src={user.avatar_url}
                    alt={user.name || user.login}
                    className="w-24 h-24 md:w-28 md:h-28 rounded-xl ring-2 ring-[var(--border-secondary)] shadow-lg transition-all duration-300 group-hover:ring-[var(--accent)]"
                    loading="lazy"
                  />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[var(--success)] border-2 border-[var(--bg-secondary)]" />
                </div>
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-xl md:text-2xl font-mono font-bold text-[var(--text-primary)]">
                    {user.name || user.login}
                  </h1>
                  <a
                    href={`https://github.com/${user.login}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1 text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors"
                    title="View on GitHub"
                  >
                    <ExternalLink className="w-4 h-4" strokeWidth={1.5} />
                  </a>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[var(--accent)] font-mono">@{user.login}</span>
                  <button
                    onClick={handleCopyUsername}
                    className="p-1 text-[var(--text-subtle)] hover:text-[var(--text-primary)] transition-colors"
                    title={copied ? 'Copied!' : 'Copy username'}
                  >
                    {copied ? (
                      <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {user.bio && (
                  <p className="text-[var(--text-secondary)] mb-4 leading-relaxed text-sm max-w-xl">
                    <span className="text-[var(--syntax-comment)]">// </span>
                    {user.bio}
                  </p>
                )}

                {/* Meta info */}
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
                  {user.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{user.location}</span>
                    </div>
                  )}
                  {user.company && (
                    <div className="flex items-center gap-1.5">
                      <Building className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>{user.company}</span>
                    </div>
                  )}
                  {user.blog && (
                    <a
                      href={user.blog.startsWith('http') ? user.blog : `https://${user.blog}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 hover:text-[var(--syntax-string)] transition-colors"
                    >
                      <LinkIcon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span className="truncate max-w-[150px]">{user.blog.replace(/^https?:\/\//, '')}</span>
                    </a>
                  )}
                  {user.twitter_username && (
                    <a
                      href={`https://twitter.com/${user.twitter_username}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 hover:text-[var(--syntax-function)] transition-colors"
                    >
                      <Twitter className="w-3.5 h-3.5" strokeWidth={1.5} />
                      <span>@{user.twitter_username}</span>
                    </a>
                  )}
                </div>

                {/* Followers/Following */}
                <div className="flex items-center gap-4 mt-4 pt-4 border-t border-[var(--border-primary)]">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Users className="w-3.5 h-3.5 text-[var(--text-subtle)]" strokeWidth={1.5} />
                    <span className="font-mono text-[var(--text-primary)]">{formatNumber(user.followers)}</span>
                    <span className="text-[var(--text-subtle)]">followers</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-mono text-[var(--text-primary)]">{formatNumber(user.following)}</span>
                    <span className="text-[var(--text-subtle)]">following</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[var(--text-subtle)] ml-auto">
                    <Calendar className="w-3.5 h-3.5" strokeWidth={1.5} />
                    <span>
                      {new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className={`grid grid-cols-2 md:grid-cols-4 gap-3 mb-6 transition-all duration-500 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <StatBox label="Repositories" value={user.public_repos} icon={BookOpen} />
          <StatBox label="Total Stars" value={formatNumber(totalStars)} icon={Star} variant="warning" />
          <StatBox label="Total Forks" value={formatNumber(totalForks)} icon={GitFork} />
          <StatBox label="Top Language" value={topLanguage} icon={Code2} variant="accent" />
        </div>

        {/* Action Buttons */}
        <div className={`flex flex-wrap gap-3 mb-6 transition-all duration-500 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <ExportPDF
            user={user}
            repos={repos}
            languageStats={languageStats}
            analytics={analytics}
            summary={summary}
          />
          <SocialCard
            user={user}
            repos={repos}
            languageStats={languageStats}
            analytics={analytics}
          />
          <button
            onClick={() => router.push(`/compare?user1=${user.login}`)}
            className="btn btn-secondary"
          >
            <GitCompare className="w-4 h-4" />
            Compare
          </button>
        </div>

        {/* Developer Insights */}
        <div className={`card p-5 md:p-6 mb-6 transition-all duration-500 delay-150 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
            <h2 className="text-sm font-mono font-medium text-[var(--text-primary)] uppercase tracking-wider">
              Developer Insights
            </h2>
          </div>
          <DeveloperInsights analytics={analytics} orgs={orgs} />
        </div>

        {/* Summary */}
        <div className={`card p-5 md:p-6 mb-6 transition-all duration-500 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-[var(--syntax-number)]" strokeWidth={1.5} />
            <h2 className="text-sm font-mono font-medium text-[var(--text-primary)] uppercase tracking-wider">
              Summary
            </h2>
          </div>
          <p className="text-[var(--text-secondary)] text-sm leading-relaxed">{summary}</p>
        </div>

        {/* Languages */}
        {Object.keys(languageStats).length > 0 && (
          <div className={`card p-5 md:p-6 mb-6 transition-all duration-500 delay-250 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[var(--syntax-keyword)]" strokeWidth={1.5} />
              <h2 className="text-sm font-mono font-medium text-[var(--text-primary)] uppercase tracking-wider">
                Languages
              </h2>
            </div>
            <LanguageBar stats={languageStats} />
          </div>
        )}

        {/* Tech Stack */}
        {repos.some(r => r.topics && r.topics.length > 0) && (
          <div className={`card p-5 md:p-6 mb-6 transition-all duration-500 delay-250 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
            <div className="flex items-center gap-2 mb-4">
              <Layers className="w-4 h-4 text-[var(--syntax-string)]" strokeWidth={1.5} />
              <h2 className="text-sm font-mono font-medium text-[var(--text-primary)] uppercase tracking-wider">
                Tech Stack
              </h2>
            </div>
            <TechStack repos={repos} />
          </div>
        )}

        {/* Repositories */}
        <div className={`mb-6 transition-all duration-500 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-[var(--accent)]" strokeWidth={1.5} />
              <h2 className="text-sm font-mono font-medium text-[var(--text-primary)] uppercase tracking-wider">
                Repositories
              </h2>
              <span className="badge badge-muted text-xs">
                {repos.length}
              </span>
            </div>
            <div className="flex gap-1.5">
              {(['all', 'stars', 'recent'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setRepoFilter(filter)}
                  className={cn(
                    'px-3 py-1.5 text-xs rounded-lg font-mono transition-all',
                    repoFilter === filter
                      ? 'bg-[var(--accent)] text-[var(--bg-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)]'
                  )}
                >
                  {filter === 'all' ? 'top' : filter === 'stars' ? 'stars' : 'recent'}
                </button>
              ))}
            </div>
          </div>

          {repos.length === 0 ? (
            <div className="card text-center py-12">
              <BookOpen className="w-10 h-10 mx-auto mb-3 text-[var(--text-subtle)]" strokeWidth={1.5} />
              <p className="text-[var(--text-muted)] text-sm">No public repositories</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {displayedRepos.map((repo, index) => (
                  <div
                    key={repo.id}
                    className="transition-all duration-300"
                    style={{ transitionDelay: `${index * 50}ms` }}
                  >
                    <RepoCard repo={repo} />
                  </div>
                ))}
              </div>

              {filteredRepos.length > 10 && !showAllRepos && (
                <div className="text-center mt-6">
                  <button
                    onClick={() => setShowAllRepos(true)}
                    className="btn btn-secondary"
                  >
                    Show {filteredRepos.length - 10} more
                  </button>
                </div>
              )}

              {showAllRepos && filteredRepos.length > 10 && (
                <div className="text-center mt-6">
                  <button
                    onClick={() => setShowAllRepos(false)}
                    className="btn btn-secondary"
                  >
                    Show less
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

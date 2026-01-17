'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import {
  ArrowLeft,
  GitCompare,
  Star,
  GitFork,
  BookOpen,
  Users,
  Calendar,
  Code2,
  Trophy,
  Target,
  Zap,
  X,
  Search,
  Loader2,
  Plus,
} from 'lucide-react';
import {
  fetcher,
  calculateLanguageStats,
  getTopLanguage,
  calculateDeveloperAnalytics,
} from '@/lib/github-api';
import { formatNumber } from '@/lib/utils';
import { GitHubUser, GitHubRepo } from '@/lib/github-types';
import { getLanguageColor } from '@/lib/language-colors';
import { cn } from '@/lib/utils';

function CompareInput({
  value,
  onChange,
  onSearch,
  onClear,
  placeholder,
  isLoading,
}: {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
  onClear: () => void;
  placeholder: string;
  isLoading: boolean;
}) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch()}
        placeholder={placeholder}
        className="input w-full pl-4 pr-20 py-3 font-mono text-sm"
        autoComplete="off"
      />
      {value && (
        <button
          type="button"
          onClick={onClear}
          className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      )}
      <button
        type="button"
        onClick={onSearch}
        disabled={!value.trim() || isLoading}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--text-muted)] hover:text-[var(--accent)] disabled:opacity-50 transition-colors"
      >
        {isLoading ? <Loader2 className="w-4 h-4 spin" /> : <Search className="w-4 h-4" />}
      </button>
    </div>
  );
}

function UserCard({
  user,
  repos,
  onRemove,
  isWinner,
}: {
  user: GitHubUser;
  repos: GitHubRepo[];
  onRemove: () => void;
  isWinner?: { [key: string]: boolean };
}) {
  const languageStats = calculateLanguageStats(repos);
  const topLanguage = getTopLanguage(languageStats);
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const analytics = calculateDeveloperAnalytics(user, repos, languageStats);

  const StatRow = ({ label, value, icon: Icon, field }: { label: string; value: string | number; icon: React.ElementType; field: string }) => (
    <div className={cn(
      'flex items-center justify-between py-2 px-3 rounded-lg transition-colors',
      isWinner?.[field] ? 'bg-[var(--accent)]/10' : ''
    )}>
      <span className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
        <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
        {label}
      </span>
      <span className={cn(
        'font-mono text-sm',
        isWinner?.[field] ? 'text-[var(--accent)] font-semibold' : 'text-[var(--text-primary)]'
      )}>
        {value}
      </span>
    </div>
  );

  return (
    <div className="card p-5 relative">
      <button
        onClick={onRemove}
        className="absolute top-3 right-3 p-1.5 text-[var(--text-muted)] hover:text-[var(--error)] rounded transition-colors"
      >
        <X className="w-4 h-4" />
      </button>

      {/* Header */}
      <div className="flex items-center gap-4 mb-5 pb-4 border-b border-[var(--border-primary)]">
        <img
          src={user.avatar_url}
          alt={user.login}
          className="w-16 h-16 rounded-xl ring-2 ring-[var(--border-secondary)]"
        />
        <div>
          <h3 className="font-mono font-bold text-[var(--text-primary)]">{user.name || user.login}</h3>
          <p className="text-sm text-[var(--accent)]">@{user.login}</p>
          {user.bio && (
            <p className="text-xs text-[var(--text-muted)] mt-1 line-clamp-1">{user.bio}</p>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-1">
        <StatRow label="Repositories" value={user.public_repos} icon={BookOpen} field="repos" />
        <StatRow label="Total Stars" value={formatNumber(totalStars)} icon={Star} field="stars" />
        <StatRow label="Total Forks" value={formatNumber(totalForks)} icon={GitFork} field="forks" />
        <StatRow label="Followers" value={formatNumber(user.followers)} icon={Users} field="followers" />
        <StatRow label="Top Language" value={topLanguage} icon={Code2} field="language" />
        <StatRow label="Activity Score" value={analytics.activityScore} icon={Zap} field="activity" />
        <StatRow label="Consistency" value={analytics.consistencyScore} icon={Target} field="consistency" />
        <StatRow label="Impact Score" value={formatNumber(analytics.impactScore)} icon={Trophy} field="impact" />
        <StatRow label="Account Age" value={`${analytics.accountAgeYears}y`} icon={Calendar} field="age" />
      </div>

      {/* Top Languages */}
      <div className="mt-4 pt-4 border-t border-[var(--border-primary)]">
        <p className="text-xs text-[var(--text-muted)] mb-2">Languages</p>
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(languageStats)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([lang]) => (
              <span
                key={lang}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: getLanguageColor(lang) }} />
                {lang}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const [user1Input, setUser1Input] = useState('');
  const [user2Input, setUser2Input] = useState('');
  const [user1Name, setUser1Name] = useState<string | null>(null);
  const [user2Name, setUser2Name] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const u1 = searchParams.get('user1');
    const u2 = searchParams.get('user2');
    if (u1) {
      setUser1Name(u1);
      setUser1Input(u1);
    }
    if (u2) {
      setUser2Name(u2);
      setUser2Input(u2);
    }
  }, [searchParams]);

  // Fetch user 1 data
  const { data: user1, isLoading: user1Loading } = useSWR<GitHubUser>(
    user1Name ? `https://api.github.com/users/${user1Name}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );
  const { data: repos1 } = useSWR<GitHubRepo[]>(
    user1Name ? `https://api.github.com/users/${user1Name}/repos?per_page=100&sort=updated` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Fetch user 2 data
  const { data: user2, isLoading: user2Loading } = useSWR<GitHubUser>(
    user2Name ? `https://api.github.com/users/${user2Name}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );
  const { data: repos2 } = useSWR<GitHubRepo[]>(
    user2Name ? `https://api.github.com/users/${user2Name}/repos?per_page=100&sort=updated` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const updateURL = (u1: string | null, u2: string | null) => {
    const params = new URLSearchParams();
    if (u1) params.set('user1', u1);
    if (u2) params.set('user2', u2);
    router.push(`/compare?${params.toString()}`);
  };

  const handleSearch1 = () => {
    if (user1Input.trim()) {
      setUser1Name(user1Input.trim());
      updateURL(user1Input.trim(), user2Name);
    }
  };

  const handleSearch2 = () => {
    if (user2Input.trim()) {
      setUser2Name(user2Input.trim());
      updateURL(user1Name, user2Input.trim());
    }
  };

  // Calculate winners
  const getWinners = () => {
    if (!user1 || !user2 || !repos1 || !repos2) return [{}, {}];

    const stats1 = calculateLanguageStats(repos1);
    const stats2 = calculateLanguageStats(repos2);
    const analytics1 = calculateDeveloperAnalytics(user1, repos1, stats1);
    const analytics2 = calculateDeveloperAnalytics(user2, repos2, stats2);

    const totalStars1 = repos1.reduce((sum, r) => sum + r.stargazers_count, 0);
    const totalStars2 = repos2.reduce((sum, r) => sum + r.stargazers_count, 0);
    const totalForks1 = repos1.reduce((sum, r) => sum + r.forks_count, 0);
    const totalForks2 = repos2.reduce((sum, r) => sum + r.forks_count, 0);

    const winner1: { [key: string]: boolean } = {};
    const winner2: { [key: string]: boolean } = {};

    if (user1.public_repos > user2.public_repos) winner1.repos = true;
    else if (user2.public_repos > user1.public_repos) winner2.repos = true;

    if (totalStars1 > totalStars2) winner1.stars = true;
    else if (totalStars2 > totalStars1) winner2.stars = true;

    if (totalForks1 > totalForks2) winner1.forks = true;
    else if (totalForks2 > totalForks1) winner2.forks = true;

    if (user1.followers > user2.followers) winner1.followers = true;
    else if (user2.followers > user1.followers) winner2.followers = true;

    if (analytics1.activityScore > analytics2.activityScore) winner1.activity = true;
    else if (analytics2.activityScore > analytics1.activityScore) winner2.activity = true;

    if (analytics1.consistencyScore > analytics2.consistencyScore) winner1.consistency = true;
    else if (analytics2.consistencyScore > analytics1.consistencyScore) winner2.consistency = true;

    if (analytics1.impactScore > analytics2.impactScore) winner1.impact = true;
    else if (analytics2.impactScore > analytics1.impactScore) winner2.impact = true;

    return [winner1, winner2];
  };

  const [winner1, winner2] = getWinners();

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
        <div className={`text-center mb-8 transition-all duration-500 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-[var(--bg-tertiary)] border border-[var(--border-primary)] mb-4">
            <GitCompare className="w-7 h-7 text-[var(--accent)]" strokeWidth={1.5} />
          </div>
          <h1 className="text-3xl font-mono font-bold text-[var(--text-primary)] mb-2">
            Compare Developers
          </h1>
          <p className="text-[var(--text-muted)]">Side-by-side developer comparison</p>
        </div>

        {/* Search inputs */}
        <div className={`grid md:grid-cols-2 gap-4 mb-8 transition-all duration-500 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-2 font-mono uppercase tracking-wider">
              Developer 1
            </label>
            <CompareInput
              value={user1Input}
              onChange={setUser1Input}
              onSearch={handleSearch1}
              onClear={() => {
                setUser1Input('');
                setUser1Name(null);
                updateURL(null, user2Name);
              }}
              placeholder="Enter username..."
              isLoading={user1Loading}
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-2 font-mono uppercase tracking-wider">
              Developer 2
            </label>
            <CompareInput
              value={user2Input}
              onChange={setUser2Input}
              onSearch={handleSearch2}
              onClear={() => {
                setUser2Input('');
                setUser2Name(null);
                updateURL(user1Name, null);
              }}
              placeholder="Enter username..."
              isLoading={user2Loading}
            />
          </div>
        </div>

        {/* Comparison Cards */}
        <div className={`grid md:grid-cols-2 gap-6 transition-all duration-500 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          {/* User 1 */}
          {user1 && repos1 ? (
            <UserCard
              user={user1}
              repos={repos1}
              onRemove={() => {
                setUser1Input('');
                setUser1Name(null);
                updateURL(null, user2Name);
              }}
              isWinner={winner1}
            />
          ) : (
            <div className="card p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
              <Plus className="w-12 h-12 text-[var(--text-subtle)] mb-4" strokeWidth={1} />
              <p className="text-[var(--text-muted)] text-sm">Enter a username above to compare</p>
            </div>
          )}

          {/* User 2 */}
          {user2 && repos2 ? (
            <UserCard
              user={user2}
              repos={repos2}
              onRemove={() => {
                setUser2Input('');
                setUser2Name(null);
                updateURL(user1Name, null);
              }}
              isWinner={winner2}
            />
          ) : (
            <div className="card p-8 flex flex-col items-center justify-center text-center min-h-[400px]">
              <Plus className="w-12 h-12 text-[var(--text-subtle)] mb-4" strokeWidth={1} />
              <p className="text-[var(--text-muted)] text-sm">Enter a username above to compare</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

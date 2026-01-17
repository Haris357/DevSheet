'use client';

import { useState, useRef } from 'react';
import { Share2, Download, Copy, Check, X, Twitter, Linkedin } from 'lucide-react';
import { GitHubUser, GitHubRepo, LanguageStats } from '@/lib/github-types';
import { DeveloperAnalytics } from '@/lib/github-api';
import { formatNumber } from '@/lib/utils';
import { getLanguageColor } from '@/lib/language-colors';
import { cn } from '@/lib/utils';

interface SocialCardProps {
  user: GitHubUser;
  repos: GitHubRepo[];
  languageStats: LanguageStats;
  analytics: DeveloperAnalytics;
}

export default function SocialCard({ user, repos, languageStats, analytics }: SocialCardProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const topLanguages = Object.entries(languageStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);

  const shareUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/profile?u=${user.login}`
    : '';

  const shareText = `Check out ${user.name || user.login}'s developer profile on DevSheet! ${totalStars} stars across ${user.public_repos} repos.`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard access denied
    }
  };

  const handleTwitterShare = () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const handleLinkedInShare = () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    window.open(url, '_blank', 'width=550,height=420');
  };

  const handleDownloadImage = async () => {
    // For now, just copy the link as a fallback
    // html2canvas would need to be installed: npm install html2canvas
    handleCopyLink();
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn btn-secondary"
      >
        <Share2 className="w-4 h-4" />
        Share
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-[9999]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={() => setIsOpen(false)}
      />

      {/* Modal Container */}
      <div className="absolute inset-0 overflow-y-auto">
        <div className="min-h-full flex items-center justify-center p-4">
          <div className="code-block max-w-lg w-full relative animate-in fade-in zoom-in-95 duration-200">
            <div className="code-header justify-between">
              <div className="flex items-center gap-1.5">
                <span className="code-dot code-dot-red" />
                <span className="code-dot code-dot-yellow" />
                <span className="code-dot code-dot-green" />
                <span className="ml-3 text-xs text-[var(--text-muted)] font-mono">share.tsx</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] rounded transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5">
              {/* Preview Card */}
              <div
                ref={cardRef}
                className="bg-gradient-to-br from-[#0a0a0b] to-[#18181b] rounded-xl p-4 sm:p-6 mb-4 border border-[var(--border-primary)]"
              >
                {/* Header */}
                <div className="flex items-start gap-3 sm:gap-4 mb-4">
                  <img
                    src={user.avatar_url}
                    alt={user.login}
                    className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl ring-2 ring-[var(--accent)]/30 flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-mono font-bold text-[var(--text-primary)] text-base sm:text-lg truncate">
                      {user.name || user.login}
                    </h3>
                    <p className="text-sm text-[var(--accent)]">@{user.login}</p>
                  </div>
                  <span className={cn(
                    'badge text-[10px] flex-shrink-0',
                    analytics.experienceLevel === 'expert' ? 'badge-warning' :
                    analytics.experienceLevel === 'advanced' ? 'badge-accent' :
                    'badge-success'
                  )}>
                    {analytics.experienceLevel.charAt(0).toUpperCase() + analytics.experienceLevel.slice(1)}
                  </span>
                </div>

                {/* Stats Row */}
                <div className="grid grid-cols-4 gap-2 sm:gap-3 mb-4">
                  <div className="text-center">
                    <div className="font-mono font-bold text-[var(--text-primary)] text-sm sm:text-base">{user.public_repos}</div>
                    <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] uppercase">Repos</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono font-bold text-[var(--warning)] text-sm sm:text-base">{formatNumber(totalStars)}</div>
                    <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] uppercase">Stars</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono font-bold text-[var(--text-primary)] text-sm sm:text-base">{formatNumber(totalForks)}</div>
                    <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] uppercase">Forks</div>
                  </div>
                  <div className="text-center">
                    <div className="font-mono font-bold text-[var(--accent)] text-sm sm:text-base">{formatNumber(user.followers)}</div>
                    <div className="text-[9px] sm:text-[10px] text-[var(--text-muted)] uppercase">Followers</div>
                  </div>
                </div>

                {/* Languages */}
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-4">
                  {topLanguages.map(([lang]) => (
                    <span
                      key={lang}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-[var(--bg-tertiary)] text-[var(--text-secondary)]"
                    >
                      <span
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: getLanguageColor(lang) }}
                      />
                      {lang}
                    </span>
                  ))}
                </div>

                {/* Score bars */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-[var(--text-muted)]">Activity</span>
                      <span className="text-[var(--text-primary)] font-mono">{analytics.activityScore}</span>
                    </div>
                    <div className="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--accent-muted)] to-[var(--accent)] rounded-full"
                        style={{ width: `${analytics.activityScore}%` }}
                      />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-[var(--text-muted)]">Impact</span>
                      <span className="text-[var(--text-primary)] font-mono">{formatNumber(analytics.impactScore)}</span>
                    </div>
                    <div className="h-1.5 bg-[var(--bg-tertiary)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[var(--syntax-keyword)] to-[var(--syntax-variable)] rounded-full"
                        style={{ width: `${Math.min(analytics.impactScore / 10, 100)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 pt-3 border-t border-[var(--border-primary)] flex items-center justify-between">
                  <span className="text-[10px] text-[var(--text-subtle)] font-mono">devsheet.dev</span>
                  <span className="text-[10px] text-[var(--text-subtle)]">
                    {analytics.accountAgeYears}y on GitHub
                  </span>
                </div>
              </div>

              {/* Share Actions */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button
                    onClick={handleTwitterShare}
                    className="btn btn-secondary justify-center text-sm"
                  >
                    <Twitter className="w-4 h-4" />
                    <span className="hidden sm:inline">Twitter</span>
                  </button>
                  <button
                    onClick={handleLinkedInShare}
                    className="btn btn-secondary justify-center text-sm"
                  >
                    <Linkedin className="w-4 h-4" />
                    <span className="hidden sm:inline">LinkedIn</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  <button
                    onClick={handleDownloadImage}
                    className="btn btn-secondary justify-center text-sm"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Download</span>
                  </button>
                  <button
                    onClick={handleCopyLink}
                    className="btn btn-primary justify-center text-sm"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span className="hidden sm:inline">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span className="hidden sm:inline">Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

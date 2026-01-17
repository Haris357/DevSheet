'use client';

import { DeveloperAnalytics, GitHubOrg } from '@/lib/github-api';
import {
  Zap,
  Trophy,
  TrendingUp,
  Target,
  Layers,
  Clock,
  Award,
  Building,
  Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface DeveloperInsightsProps {
  analytics: DeveloperAnalytics;
  orgs?: GitHubOrg[];
}

const experienceBadgeConfig = {
  beginner: {
    label: 'Rising Star',
    color: 'bg-[var(--syntax-function)]/10 text-[var(--syntax-function)] border-[var(--syntax-function)]/30',
    icon: Sparkles,
  },
  intermediate: {
    label: 'Growing Dev',
    color: 'bg-[var(--success)]/10 text-[var(--success)] border-[var(--success)]/30',
    icon: TrendingUp,
  },
  advanced: {
    label: 'Skilled Dev',
    color: 'bg-[var(--syntax-keyword)]/10 text-[var(--syntax-keyword)] border-[var(--syntax-keyword)]/30',
    icon: Award,
  },
  expert: {
    label: 'Expert',
    color: 'bg-[var(--warning)]/10 text-[var(--warning)] border-[var(--warning)]/30',
    icon: Trophy,
  },
};

function ScoreBar({ value, label, icon: Icon }: { value: number; label: string; icon: React.ElementType }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
          <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
          {label}
        </span>
        <span className="font-mono text-[var(--text-primary)]">{value}</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}

export default function DeveloperInsights({ analytics, orgs }: DeveloperInsightsProps) {
  const badge = experienceBadgeConfig[analytics.experienceLevel];
  const BadgeIcon = badge.icon;

  return (
    <div className="space-y-5">
      {/* Experience Badge & Activity Status */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Experience Badge */}
        <div className={cn(
          'badge',
          badge.color
        )}>
          <BadgeIcon className="w-3.5 h-3.5" />
          {badge.label}
        </div>

        {/* Activity Status */}
        <div className={cn(
          'badge',
          analytics.recentlyActive
            ? 'badge-success'
            : 'badge-muted'
        )}>
          <span className={cn(
            'w-2 h-2 rounded-full',
            analytics.recentlyActive ? 'bg-[var(--success)] pulse' : 'bg-[var(--text-subtle)]'
          )} />
          {analytics.recentlyActive ? 'Active' : 'Inactive'}
        </div>

        {/* Account Age */}
        <div className="badge badge-muted">
          <Clock className="w-3 h-3" strokeWidth={1.5} />
          {analytics.accountAgeYears} years on GitHub
        </div>
      </div>

      {/* Score Bars */}
      <div className="grid gap-4 sm:grid-cols-2">
        <ScoreBar value={analytics.activityScore} label="Activity Score" icon={Zap} />
        <ScoreBar value={analytics.consistencyScore} label="Consistency" icon={Target} />
        <ScoreBar value={analytics.diversityScore} label="Tech Diversity" icon={Layers} />
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-[var(--text-secondary)]">
              <TrendingUp className="w-3.5 h-3.5" strokeWidth={1.5} />
              Impact Score
            </span>
            <span className="font-mono text-[var(--text-primary)]">{analytics.impactScore.toLocaleString()}</span>
          </div>
          <div className="text-[10px] text-[var(--text-muted)]">
            Based on stars + forks
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="flex flex-wrap gap-4 pt-2 text-xs text-[var(--text-secondary)]">
        <div>
          <span className="text-[var(--text-muted)]">Avg stars/repo: </span>
          <span className="font-mono text-[var(--text-primary)]">{analytics.averageStarsPerRepo}</span>
        </div>
        {analytics.topContributionAreas.length > 0 && (
          <div className="flex items-center gap-1">
            <span className="text-[var(--text-muted)]">Focus: </span>
            <span className="text-[var(--text-primary)]">
              {analytics.topContributionAreas.join(', ')}
            </span>
          </div>
        )}
      </div>

      {/* Organizations */}
      {orgs && orgs.length > 0 && (
        <div className="pt-4 border-t border-[var(--border-primary)]">
          <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] mb-3">
            <Building className="w-3.5 h-3.5" strokeWidth={1.5} />
            Organizations
          </div>
          <div className="flex flex-wrap gap-2">
            {orgs.map((org) => (
              <a
                key={org.id}
                href={`https://github.com/${org.login}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-primary)] hover:border-[var(--accent)] hover:bg-[var(--bg-hover)] transition-all"
                title={org.description || org.login}
              >
                <img
                  src={org.avatar_url}
                  alt={org.login}
                  className="w-5 h-5 rounded"
                />
                <span className="text-xs text-[var(--text-secondary)]">{org.login}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { GitHubRepo } from '@/lib/github-types';
import { getLanguageColor } from '@/lib/language-colors';
import { formatNumber, formatRelativeTime } from '@/lib/utils';
import { Star, GitFork, ExternalLink, Clock, GitBranch } from 'lucide-react';

interface RepoCardProps {
  repo: GitHubRepo;
}

export default function RepoCard({ repo }: RepoCardProps) {
  const languageColor = getLanguageColor(repo.language);

  return (
    <a
      href={repo.html_url}
      target="_blank"
      rel="noopener noreferrer"
      className="card p-4 block group card-glow"
    >
      {/* Header with repo name */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <GitBranch className="w-4 h-4 text-[var(--text-muted)] flex-shrink-0 group-hover:text-[var(--accent)] transition-colors" strokeWidth={1.5} />
          <h3 className="font-mono font-semibold text-[var(--accent)] truncate group-hover:text-glow transition-all">
            {repo.name}
          </h3>
        </div>
        <ExternalLink
          className="w-3.5 h-3.5 text-[var(--text-subtle)] opacity-0 group-hover:opacity-100 transition-all flex-shrink-0 mt-0.5"
          strokeWidth={1.5}
        />
      </div>

      {/* Description */}
      {repo.description && (
        <p className="text-sm text-[var(--text-secondary)] mb-3 line-clamp-2 leading-relaxed pl-6">
          {repo.description}
        </p>
      )}

      {/* Meta info */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)] pl-6">
        {repo.language && (
          <div className="flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ backgroundColor: languageColor }}
            />
            <span className="font-medium text-[var(--text-secondary)]">{repo.language}</span>
          </div>
        )}

        {repo.stargazers_count > 0 && (
          <div className="flex items-center gap-1 text-[var(--warning)]">
            <Star className="w-3.5 h-3.5" fill="currentColor" strokeWidth={0} />
            <span className="num font-medium">{formatNumber(repo.stargazers_count)}</span>
          </div>
        )}

        {repo.forks_count > 0 && (
          <div className="flex items-center gap-1">
            <GitFork className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span className="num">{formatNumber(repo.forks_count)}</span>
          </div>
        )}

        <div className="flex items-center gap-1 ml-auto text-[var(--text-subtle)]">
          <Clock className="w-3 h-3" strokeWidth={1.5} />
          <span className="text-[10px]">{formatRelativeTime(repo.updated_at)}</span>
        </div>
      </div>
    </a>
  );
}

import { LanguageStats } from '@/lib/github-types';
import { getLanguageColor } from '@/lib/language-colors';

interface LanguageBarProps {
  stats: LanguageStats;
  maxLanguages?: number;
}

export default function LanguageBar({ stats, maxLanguages = 6 }: LanguageBarProps) {
  const sortedLanguages = Object.entries(stats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, maxLanguages);

  const total = Object.values(stats).reduce((sum, count) => sum + count, 0);

  // Calculate "Other" if there are more languages
  const displayedTotal = sortedLanguages.reduce((sum, [, count]) => sum + count, 0);
  const otherCount = total - displayedTotal;

  return (
    <div className="space-y-4">
      {/* Combined bar with segments */}
      <div className="relative">
        <div className="h-2 rounded-full overflow-hidden flex bg-[var(--bg-tertiary)]">
          {sortedLanguages.map(([language, count]) => {
            const percentage = (count / total) * 100;
            const color = getLanguageColor(language);

            return (
              <div
                key={language}
                className="h-full transition-all duration-700 ease-out first:rounded-l-full last:rounded-r-full relative group cursor-pointer"
                style={{
                  width: `${percentage}%`,
                  backgroundColor: color,
                }}
                title={`${language}: ${percentage.toFixed(1)}%`}
              >
                {/* Hover tooltip */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[var(--bg-primary)] border border-[var(--border-secondary)] text-[var(--text-primary)] text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10 font-mono shadow-lg">
                  {language}: {percentage.toFixed(1)}%
                </div>
              </div>
            );
          })}
          {otherCount > 0 && (
            <div
              className="h-full bg-[var(--text-subtle)] transition-all duration-700 ease-out last:rounded-r-full"
              style={{ width: `${(otherCount / total) * 100}%` }}
              title={`Other: ${((otherCount / total) * 100).toFixed(1)}%`}
            />
          )}
        </div>
      </div>

      {/* Language chips */}
      <div className="flex flex-wrap gap-2">
        {sortedLanguages.map(([language, count]) => {
          const percentage = Math.round((count / total) * 100);
          const color = getLanguageColor(language);

          return (
            <div
              key={language}
              className="tag hover-lift"
            >
              <span
                className="tag-dot"
                style={{ backgroundColor: color }}
              />
              <span className="text-[var(--text-secondary)]">
                {language}
              </span>
              <span className="text-[10px] font-mono text-[var(--text-muted)] ml-0.5 num">
                {percentage}%
              </span>
            </div>
          );
        })}
        {otherCount > 0 && (
          <div className="tag">
            <span className="tag-dot bg-[var(--text-subtle)]" />
            <span className="text-[var(--text-secondary)]">Other</span>
            <span className="text-[10px] font-mono text-[var(--text-muted)] ml-0.5 num">
              {Math.round((otherCount / total) * 100)}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

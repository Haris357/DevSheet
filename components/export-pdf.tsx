'use client';

import { FileDown, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { GitHubUser, GitHubRepo, LanguageStats } from '@/lib/github-types';
import { DeveloperAnalytics } from '@/lib/github-api';
import { formatNumber } from '@/lib/utils';

interface ExportPDFProps {
  user: GitHubUser;
  repos: GitHubRepo[];
  languageStats: LanguageStats;
  analytics: DeveloperAnalytics;
  summary: string;
}

export default function ExportPDF({ user, repos, languageStats, analytics, summary }: ExportPDFProps) {
  const [isExporting, setIsExporting] = useState(false);

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  const handleExport = async () => {
    setIsExporting(true);

    try {
      // Create a printable HTML document
      const topLanguages = Object.entries(languageStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6);

      const totalLangRepos = Object.values(languageStats).reduce((a, b) => a + b, 0);

      const topRepos = [...repos]
        .sort((a, b) => b.stargazers_count - a.stargazers_count)
        .slice(0, 6);

      const printContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>${user.name || user.login} - DevSheet Profile</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              background: #fff;
              color: #1a1a1a;
              padding: 40px;
              max-width: 800px;
              margin: 0 auto;
            }
            .header {
              display: flex;
              align-items: center;
              gap: 24px;
              margin-bottom: 32px;
              padding-bottom: 24px;
              border-bottom: 2px solid #e5e5e5;
            }
            .avatar {
              width: 100px;
              height: 100px;
              border-radius: 16px;
              border: 3px solid #22d3ee;
            }
            .name {
              font-size: 28px;
              font-weight: 700;
              color: #0a0a0b;
            }
            .username {
              font-size: 16px;
              color: #22d3ee;
              margin-top: 4px;
            }
            .bio {
              font-size: 14px;
              color: #666;
              margin-top: 8px;
              max-width: 400px;
            }
            .meta {
              display: flex;
              gap: 16px;
              margin-top: 12px;
              font-size: 12px;
              color: #888;
            }
            .stats-grid {
              display: grid;
              grid-template-columns: repeat(4, 1fr);
              gap: 16px;
              margin-bottom: 32px;
            }
            .stat-box {
              background: #f5f5f5;
              padding: 16px;
              border-radius: 12px;
              text-align: center;
            }
            .stat-value {
              font-size: 24px;
              font-weight: 700;
              color: #0a0a0b;
            }
            .stat-label {
              font-size: 11px;
              color: #888;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-top: 4px;
            }
            .section {
              margin-bottom: 28px;
            }
            .section-title {
              font-size: 14px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 1px;
              color: #888;
              margin-bottom: 16px;
              padding-bottom: 8px;
              border-bottom: 1px solid #e5e5e5;
            }
            .insights-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
            }
            .insight-item {
              display: flex;
              justify-content: space-between;
              padding: 8px 12px;
              background: #fafafa;
              border-radius: 8px;
            }
            .insight-label { color: #666; font-size: 13px; }
            .insight-value { font-weight: 600; color: #0a0a0b; font-size: 13px; }
            .languages-bar {
              height: 8px;
              border-radius: 4px;
              overflow: hidden;
              display: flex;
              margin-bottom: 12px;
            }
            .lang-segment { height: 100%; }
            .languages-legend {
              display: flex;
              flex-wrap: wrap;
              gap: 12px;
            }
            .lang-item {
              display: flex;
              align-items: center;
              gap: 6px;
              font-size: 12px;
            }
            .lang-dot {
              width: 10px;
              height: 10px;
              border-radius: 50%;
            }
            .summary {
              font-size: 14px;
              line-height: 1.7;
              color: #444;
              background: #f9fafb;
              padding: 16px;
              border-radius: 12px;
              border-left: 4px solid #22d3ee;
            }
            .repos-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
            }
            .repo-card {
              padding: 12px;
              background: #fafafa;
              border-radius: 8px;
              border: 1px solid #e5e5e5;
            }
            .repo-name {
              font-weight: 600;
              color: #22d3ee;
              font-size: 13px;
              margin-bottom: 4px;
            }
            .repo-desc {
              font-size: 11px;
              color: #666;
              margin-bottom: 8px;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            }
            .repo-meta {
              display: flex;
              gap: 12px;
              font-size: 11px;
              color: #888;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e5e5;
              text-align: center;
              font-size: 11px;
              color: #aaa;
            }
            @media print {
              body { padding: 20px; }
              .stat-box { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <img src="${user.avatar_url}" alt="${user.login}" class="avatar" />
            <div>
              <div class="name">${user.name || user.login}</div>
              <div class="username">@${user.login}</div>
              ${user.bio ? `<div class="bio">${user.bio}</div>` : ''}
              <div class="meta">
                ${user.location ? `<span>📍 ${user.location}</span>` : ''}
                ${user.company ? `<span>🏢 ${user.company}</span>` : ''}
                <span>📅 Joined ${new Date(user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-box">
              <div class="stat-value">${user.public_repos}</div>
              <div class="stat-label">Repositories</div>
            </div>
            <div class="stat-box">
              <div class="stat-value">${formatNumber(totalStars)}</div>
              <div class="stat-label">Total Stars</div>
            </div>
            <div class="stat-box">
              <div class="stat-value">${formatNumber(totalForks)}</div>
              <div class="stat-label">Total Forks</div>
            </div>
            <div class="stat-box">
              <div class="stat-value">${formatNumber(user.followers)}</div>
              <div class="stat-label">Followers</div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Developer Insights</div>
            <div class="insights-grid">
              <div class="insight-item">
                <span class="insight-label">Experience Level</span>
                <span class="insight-value">${analytics.experienceLevel.charAt(0).toUpperCase() + analytics.experienceLevel.slice(1)}</span>
              </div>
              <div class="insight-item">
                <span class="insight-label">Activity Score</span>
                <span class="insight-value">${analytics.activityScore}/100</span>
              </div>
              <div class="insight-item">
                <span class="insight-label">Consistency Score</span>
                <span class="insight-value">${analytics.consistencyScore}/100</span>
              </div>
              <div class="insight-item">
                <span class="insight-label">Impact Score</span>
                <span class="insight-value">${formatNumber(analytics.impactScore)}</span>
              </div>
              <div class="insight-item">
                <span class="insight-label">Tech Diversity</span>
                <span class="insight-value">${analytics.diversityScore}/100</span>
              </div>
              <div class="insight-item">
                <span class="insight-label">Account Age</span>
                <span class="insight-value">${analytics.accountAgeYears} years</span>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Summary</div>
            <div class="summary">${summary}</div>
          </div>

          <div class="section">
            <div class="section-title">Languages</div>
            <div class="languages-bar">
              ${topLanguages.map(([lang, count]) => {
                const colors: { [key: string]: string } = {
                  JavaScript: '#f7df1e', TypeScript: '#3178c6', Python: '#3572A5',
                  Java: '#b07219', Go: '#00ADD8', Rust: '#dea584', 'C#': '#178600',
                  Ruby: '#701516', PHP: '#4F5D95', Swift: '#F05138', Kotlin: '#A97BFF',
                  C: '#555555', 'C++': '#f34b7d', HTML: '#e34c26', CSS: '#563d7c',
                  Shell: '#89e051', Vue: '#41b883', React: '#61dafb'
                };
                return `<div class="lang-segment" style="width: ${(count / totalLangRepos) * 100}%; background: ${colors[lang] || '#888'}"></div>`;
              }).join('')}
            </div>
            <div class="languages-legend">
              ${topLanguages.map(([lang, count]) => {
                const colors: { [key: string]: string } = {
                  JavaScript: '#f7df1e', TypeScript: '#3178c6', Python: '#3572A5',
                  Java: '#b07219', Go: '#00ADD8', Rust: '#dea584', 'C#': '#178600',
                  Ruby: '#701516', PHP: '#4F5D95', Swift: '#F05138', Kotlin: '#A97BFF',
                  C: '#555555', 'C++': '#f34b7d', HTML: '#e34c26', CSS: '#563d7c',
                  Shell: '#89e051', Vue: '#41b883', React: '#61dafb'
                };
                return `<div class="lang-item"><span class="lang-dot" style="background: ${colors[lang] || '#888'}"></span>${lang} ${Math.round((count / totalLangRepos) * 100)}%</div>`;
              }).join('')}
            </div>
          </div>

          <div class="section">
            <div class="section-title">Top Repositories</div>
            <div class="repos-grid">
              ${topRepos.map(repo => `
                <div class="repo-card">
                  <div class="repo-name">${repo.name}</div>
                  ${repo.description ? `<div class="repo-desc">${repo.description}</div>` : ''}
                  <div class="repo-meta">
                    ${repo.language ? `<span>${repo.language}</span>` : ''}
                    <span>⭐ ${repo.stargazers_count}</span>
                    <span>🍴 ${repo.forks_count}</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="footer">
            Generated by DevSheet • ${new Date().toLocaleDateString()}
          </div>
        </body>
        </html>
      `;

      // Open print dialog
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(printContent);
        printWindow.document.close();
        printWindow.onload = () => {
          printWindow.print();
        };
      }
    } catch (error) {
      console.error('Export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className="btn btn-secondary"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 spin" />
      ) : (
        <FileDown className="w-4 h-4" />
      )}
      Export PDF
    </button>
  );
}

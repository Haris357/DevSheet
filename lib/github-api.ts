import { GitHubUser, GitHubRepo, SearchResults, LanguageStats } from './github-types';

const GITHUB_API = 'https://api.github.com';

// Get stored token from localStorage or env
const getAuthHeaders = (): HeadersInit => {
  // First check env variable
  const envToken = process.env.NEXT_PUBLIC_GITHUB_TOKEN;
  if (envToken) {
    return { Authorization: `Bearer ${envToken}` };
  }

  // Then check localStorage (user-provided token)
  if (typeof window === 'undefined') return {};
  const token = localStorage.getItem('devsheet_github_token');
  if (token) {
    return { Authorization: `Bearer ${token}` };
  }
  return {};
};

// Custom error class with more details
export class GitHubApiError extends Error {
  status: number;
  rateLimitRemaining: number | null;
  rateLimitReset: Date | null;

  constructor(message: string, status: number, headers?: Headers) {
    super(message);
    this.name = 'GitHubApiError';
    this.status = status;
    this.rateLimitRemaining = headers
      ? parseInt(headers.get('x-ratelimit-remaining') || '0', 10)
      : null;
    this.rateLimitReset = headers?.get('x-ratelimit-reset')
      ? new Date(parseInt(headers.get('x-ratelimit-reset')!, 10) * 1000)
      : null;
  }
}

export const fetcher = async (url: string) => {
  const res = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github.v3+json',
      ...getAuthHeaders(),
    },
  });

  if (!res.ok) {
    let message = 'An error occurred while fetching data';

    if (res.status === 404) {
      message = 'Not Found';
    } else if (res.status === 403) {
      const remaining = res.headers.get('x-ratelimit-remaining');
      if (remaining === '0') {
        message = 'GitHub API rate limit exceeded';
      } else {
        message = 'Access forbidden';
      }
    } else if (res.status === 401) {
      message = 'Invalid authentication token';
    }

    throw new GitHubApiError(message, res.status, res.headers);
  }

  return res.json();
};

export const getUser = async (username: string): Promise<GitHubUser> => {
  return fetcher(`${GITHUB_API}/users/${encodeURIComponent(username)}`);
};

export const getUserRepos = async (username: string): Promise<GitHubRepo[]> => {
  return fetcher(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`
  );
};

export const searchUsers = async (
  query: string,
  language?: string,
  location?: string
): Promise<SearchResults> => {
  const parts: string[] = [];

  if (query) {
    parts.push(query);
  }
  if (language) {
    parts.push(`language:${language}`);
  }
  if (location) {
    parts.push(`location:${location}`);
  }

  const searchQuery = parts.join(' ');
  return fetcher(
    `${GITHUB_API}/search/users?q=${encodeURIComponent(searchQuery)}&per_page=30`
  );
};

export const calculateLanguageStats = (repos: GitHubRepo[]): LanguageStats => {
  const stats: LanguageStats = {};

  repos.forEach((repo) => {
    if (repo.language) {
      stats[repo.language] = (stats[repo.language] || 0) + 1;
    }
  });

  return stats;
};

export const getTopLanguage = (stats: LanguageStats): string => {
  const entries = Object.entries(stats);
  if (entries.length === 0) return 'N/A';

  return entries.reduce((a, b) => (a[1] > b[1] ? a : b))[0];
};

export const generateSummary = (
  user: GitHubUser,
  repos: GitHubRepo[],
  languageStats: LanguageStats
): string => {
  const name = user.name || user.login;
  const topLanguage = getTopLanguage(languageStats);
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  // Handle empty repos case
  if (repos.length === 0) {
    const year = new Date(user.created_at).getFullYear();
    return `${name} joined GitHub in ${year} and hasn't published any public repositories yet.`;
  }

  const mostPopularRepo = repos.reduce(
    (prev, current) =>
      prev.stargazers_count > current.stargazers_count ? prev : current,
    repos[0]
  );

  const year = new Date(user.created_at).getFullYear();

  const languageText =
    topLanguage !== 'N/A'
      ? `who mainly works with ${topLanguage}`
      : 'exploring various technologies';

  let summary = `${name} is a developer ${languageText}. `;
  summary += `They have ${user.public_repos} public ${user.public_repos === 1 ? 'project' : 'projects'}`;

  if (totalStars > 0) {
    summary += ` with ${totalStars.toLocaleString()} total stars`;
  }

  summary += `. `;

  if (mostPopularRepo && mostPopularRepo.stargazers_count > 0) {
    summary += `Their most popular project is ${mostPopularRepo.name} with ${mostPopularRepo.stargazers_count.toLocaleString()} stars. `;
  }

  summary += `Been on GitHub since ${year}.`;

  return summary;
};

// Rate limit info helper
export const getRateLimitInfo = async (): Promise<{
  remaining: number;
  limit: number;
  reset: Date;
} | null> => {
  try {
    const res = await fetch(`${GITHUB_API}/rate_limit`, {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        ...getAuthHeaders(),
      },
    });

    if (!res.ok) return null;

    const data = await res.json();
    return {
      remaining: data.rate.remaining,
      limit: data.rate.limit,
      reset: new Date(data.rate.reset * 1000),
    };
  } catch {
    return null;
  }
};

// Token management
export const setGitHubToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('devsheet_github_token', token);
};

export const getGitHubToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('devsheet_github_token');
};

export const removeGitHubToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('devsheet_github_token');
};

// Validate token
export const validateGitHubToken = async (token: string): Promise<boolean> => {
  try {
    const res = await fetch(`${GITHUB_API}/user`, {
      headers: {
        Accept: 'application/vnd.github.v3+json',
        Authorization: `Bearer ${token}`,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
};

// ============ DEVELOPER ANALYTICS ============

export interface DeveloperAnalytics {
  activityScore: number; // 0-100
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  impactScore: number; // Based on stars + forks
  consistencyScore: number; // Based on repo update frequency
  diversityScore: number; // Based on language variety
  recentlyActive: boolean;
  accountAgeYears: number;
  averageStarsPerRepo: number;
  topContributionAreas: string[];
}

export const calculateDeveloperAnalytics = (
  user: GitHubUser,
  repos: GitHubRepo[],
  languageStats: LanguageStats
): DeveloperAnalytics => {
  const now = new Date();
  const accountCreated = new Date(user.created_at);
  const accountAgeYears = (now.getTime() - accountCreated.getTime()) / (1000 * 60 * 60 * 24 * 365);

  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);
  const totalForks = repos.reduce((sum, repo) => sum + repo.forks_count, 0);

  // Calculate recent activity (repos updated in last 90 days)
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
  const recentRepos = repos.filter(repo => new Date(repo.pushed_at) > ninetyDaysAgo);
  const recentlyActive = recentRepos.length > 0;

  // Activity Score (0-100)
  // Factors: recent repos, update frequency, followers
  const recentActivityPoints = Math.min(recentRepos.length * 10, 30);
  const followerPoints = Math.min(Math.log10(user.followers + 1) * 10, 20);
  const repoPoints = Math.min(user.public_repos * 2, 30);
  const starPoints = Math.min(Math.log10(totalStars + 1) * 5, 20);
  const activityScore = Math.round(recentActivityPoints + followerPoints + repoPoints + starPoints);

  // Experience Level
  let experienceLevel: DeveloperAnalytics['experienceLevel'] = 'beginner';
  if (accountAgeYears >= 5 && totalStars >= 100 && user.public_repos >= 20) {
    experienceLevel = 'expert';
  } else if (accountAgeYears >= 3 && totalStars >= 50 && user.public_repos >= 10) {
    experienceLevel = 'advanced';
  } else if (accountAgeYears >= 1 && user.public_repos >= 5) {
    experienceLevel = 'intermediate';
  }

  // Impact Score (stars + forks weighted)
  const impactScore = totalStars + (totalForks * 2);

  // Consistency Score (average days between repo updates)
  const sortedByUpdate = [...repos].sort((a, b) =>
    new Date(b.pushed_at).getTime() - new Date(a.pushed_at).getTime()
  );
  let consistencyScore = 0;
  if (sortedByUpdate.length >= 2) {
    const updateGaps: number[] = [];
    for (let i = 1; i < Math.min(sortedByUpdate.length, 10); i++) {
      const gap = new Date(sortedByUpdate[i-1].pushed_at).getTime() -
                  new Date(sortedByUpdate[i].pushed_at).getTime();
      updateGaps.push(gap / (1000 * 60 * 60 * 24)); // days
    }
    const avgGap = updateGaps.reduce((a, b) => a + b, 0) / updateGaps.length;
    consistencyScore = Math.round(Math.max(0, 100 - avgGap)); // Higher = more consistent
  }

  // Diversity Score (number of unique languages)
  const numLanguages = Object.keys(languageStats).length;
  const diversityScore = Math.min(numLanguages * 15, 100);

  // Average stars per repo
  const averageStarsPerRepo = repos.length > 0 ? totalStars / repos.length : 0;

  // Top contribution areas based on language stats
  const topContributionAreas = Object.entries(languageStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([lang]) => lang);

  return {
    activityScore: Math.min(activityScore, 100),
    experienceLevel,
    impactScore,
    consistencyScore: Math.min(consistencyScore, 100),
    diversityScore,
    recentlyActive,
    accountAgeYears: Math.round(accountAgeYears * 10) / 10,
    averageStarsPerRepo: Math.round(averageStarsPerRepo * 10) / 10,
    topContributionAreas,
  };
};

// Get user's starred repos (shows their interests)
export const getUserStarred = async (username: string, limit = 10): Promise<GitHubRepo[]> => {
  return fetcher(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/starred?per_page=${limit}&sort=updated`
  );
};

// Get user's organizations
export interface GitHubOrg {
  login: string;
  id: number;
  avatar_url: string;
  description: string | null;
}

export const getUserOrgs = async (username: string): Promise<GitHubOrg[]> => {
  return fetcher(`${GITHUB_API}/users/${encodeURIComponent(username)}/orgs`);
};

// Get user's recent events (activity)
export interface GitHubEvent {
  id: string;
  type: string;
  repo: { name: string };
  created_at: string;
}

export const getUserEvents = async (username: string, limit = 30): Promise<GitHubEvent[]> => {
  return fetcher(
    `${GITHUB_API}/users/${encodeURIComponent(username)}/events/public?per_page=${limit}`
  );
};

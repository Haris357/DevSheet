export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string | null;
  company: string | null;
  blog: string;
  location: string | null;
  email: string | null;
  bio: string | null;
  twitter_username: string | null;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
  updated_at: string;
}

export interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  size: number;
  topics?: string[];
}

export interface SearchUser {
  login: string;
  id: number;
  avatar_url: string;
}

export interface SearchResults {
  total_count: number;
  incomplete_results: boolean;
  items: SearchUser[];
}

export interface LanguageStats {
  [key: string]: number;
}

export interface RecentSearch {
  username: string;
  timestamp: number;
}

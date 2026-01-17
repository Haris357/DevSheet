import { RecentSearch } from './github-types';

const STORAGE_KEY = 'devsheet_recent_searches';
const MAX_SEARCHES = 5;

export const getRecentSearches = (): RecentSearch[] => {
  if (typeof window === 'undefined') return [];

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

export const addRecentSearch = (username: string): void => {
  if (typeof window === 'undefined') return;

  try {
    const searches = getRecentSearches();
    const filtered = searches.filter(s => s.username.toLowerCase() !== username.toLowerCase());

    const updated = [
      { username, timestamp: Date.now() },
      ...filtered
    ].slice(0, MAX_SEARCHES);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage errors
  }
};

export const clearRecentSearches = (): void => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
};

export const removeRecentSearch = (username: string): void => {
  if (typeof window === 'undefined') return;

  try {
    const searches = getRecentSearches();
    const filtered = searches.filter(s => s.username.toLowerCase() !== username.toLowerCase());
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
  } catch {
    // Ignore storage errors
  }
};

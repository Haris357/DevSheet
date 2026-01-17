// Simple client-side analytics tracking
// Stores data in localStorage for demo purposes

export interface AnalyticsData {
  totalVisits: number;
  uniqueVisitors: number;
  totalSearches: number;
  totalProfileViews: number;
  popularSearches: { query: string; count: number }[];
  popularLanguages: { language: string; count: number }[];
  recentActivity: { type: string; value: string; timestamp: number }[];
  dailyVisits: { date: string; count: number }[];
}

const ANALYTICS_KEY = 'devsheet_analytics';
const VISITOR_KEY = 'devsheet_visitor_id';

// Generate unique visitor ID
function getVisitorId(): string {
  if (typeof window === 'undefined') return '';

  let visitorId = localStorage.getItem(VISITOR_KEY);
  if (!visitorId) {
    visitorId = `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem(VISITOR_KEY, visitorId);
  }
  return visitorId;
}

// Get current analytics data
export function getAnalytics(): AnalyticsData {
  if (typeof window === 'undefined') {
    return getDefaultAnalytics();
  }

  try {
    const stored = localStorage.getItem(ANALYTICS_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // Ignore parsing errors
  }

  return getDefaultAnalytics();
}

function getDefaultAnalytics(): AnalyticsData {
  return {
    totalVisits: 0,
    uniqueVisitors: 0,
    totalSearches: 0,
    totalProfileViews: 0,
    popularSearches: [],
    popularLanguages: [],
    recentActivity: [],
    dailyVisits: [],
  };
}

// Save analytics data
function saveAnalytics(data: AnalyticsData): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

// Track a page visit
export function trackVisit(): void {
  const data = getAnalytics();
  const visitorId = getVisitorId();
  const today = new Date().toISOString().split('T')[0];

  // Increment total visits
  data.totalVisits++;

  // Check if new unique visitor (simplified check)
  const visitedBefore = localStorage.getItem(`visited_${visitorId}`);
  if (!visitedBefore) {
    data.uniqueVisitors++;
    localStorage.setItem(`visited_${visitorId}`, 'true');
  }

  // Update daily visits
  const todayIndex = data.dailyVisits.findIndex(d => d.date === today);
  if (todayIndex >= 0) {
    data.dailyVisits[todayIndex].count++;
  } else {
    data.dailyVisits.push({ date: today, count: 1 });
    // Keep only last 30 days
    if (data.dailyVisits.length > 30) {
      data.dailyVisits = data.dailyVisits.slice(-30);
    }
  }

  saveAnalytics(data);
}

// Track a search
export function trackSearch(query: string, type: 'user' | 'language' = 'user'): void {
  const data = getAnalytics();

  data.totalSearches++;

  if (type === 'user') {
    // Update popular searches
    const searchIndex = data.popularSearches.findIndex(s => s.query.toLowerCase() === query.toLowerCase());
    if (searchIndex >= 0) {
      data.popularSearches[searchIndex].count++;
    } else {
      data.popularSearches.push({ query, count: 1 });
    }

    // Sort by count and keep top 10
    data.popularSearches.sort((a, b) => b.count - a.count);
    data.popularSearches = data.popularSearches.slice(0, 10);
  } else {
    // Update popular languages
    const langIndex = data.popularLanguages.findIndex(l => l.language.toLowerCase() === query.toLowerCase());
    if (langIndex >= 0) {
      data.popularLanguages[langIndex].count++;
    } else {
      data.popularLanguages.push({ language: query, count: 1 });
    }

    // Sort by count and keep top 10
    data.popularLanguages.sort((a, b) => b.count - a.count);
    data.popularLanguages = data.popularLanguages.slice(0, 10);
  }

  // Add to recent activity
  data.recentActivity.unshift({
    type: type === 'user' ? 'search' : 'language',
    value: query,
    timestamp: Date.now(),
  });

  // Keep only last 50 activities
  data.recentActivity = data.recentActivity.slice(0, 50);

  saveAnalytics(data);
}

// Track a profile view
export function trackProfileView(username: string): void {
  const data = getAnalytics();

  data.totalProfileViews++;

  // Add to recent activity
  data.recentActivity.unshift({
    type: 'profile',
    value: username,
    timestamp: Date.now(),
  });

  // Keep only last 50 activities
  data.recentActivity = data.recentActivity.slice(0, 50);

  saveAnalytics(data);
}

// Get stats for display
export function getDisplayStats(): {
  visitors: number;
  searches: number;
  profiles: number;
  todayVisits: number;
  topSearches: { query: string; count: number }[];
  topLanguages: { language: string; count: number }[];
  recentSearches: { value: string; timestamp: number }[];
} {
  const data = getAnalytics();
  const today = new Date().toISOString().split('T')[0];

  const todayData = data.dailyVisits.find(d => d.date === today);

  return {
    visitors: data.uniqueVisitors,
    searches: data.totalSearches,
    profiles: data.totalProfileViews,
    todayVisits: todayData?.count || 0,
    topSearches: data.popularSearches.slice(0, 5),
    topLanguages: data.popularLanguages.slice(0, 5),
    recentSearches: data.recentActivity
      .filter(a => a.type === 'search' || a.type === 'language')
      .slice(0, 10)
      .map(a => ({ value: a.value, timestamp: a.timestamp })),
  };
}

// Format timestamp as relative time
export function formatRelativeTime(timestamp: number): string {
  const now = Date.now();
  const diff = now - timestamp;

  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'just now';
}

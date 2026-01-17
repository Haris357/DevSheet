'use client';

import { GitHubRepo } from '@/lib/github-types';
import { Layers, ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TechStackProps {
  repos: GitHubRepo[];
}

// Category mapping for common tech topics
const techCategories: { [key: string]: { category: string; color: string } } = {
  // Frameworks
  react: { category: 'Frontend', color: '#61dafb' },
  nextjs: { category: 'Frontend', color: '#000000' },
  'next-js': { category: 'Frontend', color: '#000000' },
  vue: { category: 'Frontend', color: '#41b883' },
  vuejs: { category: 'Frontend', color: '#41b883' },
  angular: { category: 'Frontend', color: '#dd0031' },
  svelte: { category: 'Frontend', color: '#ff3e00' },
  nuxt: { category: 'Frontend', color: '#00dc82' },
  gatsby: { category: 'Frontend', color: '#663399' },
  remix: { category: 'Frontend', color: '#000000' },

  // Backend
  nodejs: { category: 'Backend', color: '#339933' },
  'node-js': { category: 'Backend', color: '#339933' },
  express: { category: 'Backend', color: '#000000' },
  fastify: { category: 'Backend', color: '#000000' },
  nestjs: { category: 'Backend', color: '#e0234e' },
  django: { category: 'Backend', color: '#092e20' },
  flask: { category: 'Backend', color: '#000000' },
  fastapi: { category: 'Backend', color: '#009688' },
  rails: { category: 'Backend', color: '#cc0000' },
  'ruby-on-rails': { category: 'Backend', color: '#cc0000' },
  spring: { category: 'Backend', color: '#6db33f' },
  'spring-boot': { category: 'Backend', color: '#6db33f' },
  laravel: { category: 'Backend', color: '#ff2d20' },
  gin: { category: 'Backend', color: '#00ADD8' },
  fiber: { category: 'Backend', color: '#00ADD8' },

  // Databases
  mongodb: { category: 'Database', color: '#47a248' },
  postgresql: { category: 'Database', color: '#4169e1' },
  postgres: { category: 'Database', color: '#4169e1' },
  mysql: { category: 'Database', color: '#4479a1' },
  redis: { category: 'Database', color: '#dc382d' },
  sqlite: { category: 'Database', color: '#003b57' },
  prisma: { category: 'Database', color: '#2d3748' },
  supabase: { category: 'Database', color: '#3ecf8e' },
  firebase: { category: 'Database', color: '#ffca28' },
  dynamodb: { category: 'Database', color: '#4053d6' },

  // DevOps & Cloud
  docker: { category: 'DevOps', color: '#2496ed' },
  kubernetes: { category: 'DevOps', color: '#326ce5' },
  k8s: { category: 'DevOps', color: '#326ce5' },
  aws: { category: 'Cloud', color: '#ff9900' },
  gcp: { category: 'Cloud', color: '#4285f4' },
  azure: { category: 'Cloud', color: '#0078d4' },
  vercel: { category: 'Cloud', color: '#000000' },
  netlify: { category: 'Cloud', color: '#00c7b7' },
  terraform: { category: 'DevOps', color: '#7b42bc' },
  ansible: { category: 'DevOps', color: '#ee0000' },
  'github-actions': { category: 'DevOps', color: '#2088ff' },
  cicd: { category: 'DevOps', color: '#666666' },

  // Mobile
  'react-native': { category: 'Mobile', color: '#61dafb' },
  flutter: { category: 'Mobile', color: '#02569b' },
  swift: { category: 'Mobile', color: '#f05138' },
  kotlin: { category: 'Mobile', color: '#7f52ff' },
  ios: { category: 'Mobile', color: '#000000' },
  android: { category: 'Mobile', color: '#3ddc84' },

  // Tools & Libraries
  typescript: { category: 'Language', color: '#3178c6' },
  javascript: { category: 'Language', color: '#f7df1e' },
  python: { category: 'Language', color: '#3572a5' },
  golang: { category: 'Language', color: '#00add8' },
  rust: { category: 'Language', color: '#dea584' },
  graphql: { category: 'API', color: '#e10098' },
  rest: { category: 'API', color: '#666666' },
  'rest-api': { category: 'API', color: '#666666' },
  websocket: { category: 'API', color: '#666666' },
  tailwindcss: { category: 'Styling', color: '#06b6d4' },
  tailwind: { category: 'Styling', color: '#06b6d4' },
  sass: { category: 'Styling', color: '#cc6699' },
  'styled-components': { category: 'Styling', color: '#db7093' },

  // AI/ML
  'machine-learning': { category: 'AI/ML', color: '#ff6f00' },
  ml: { category: 'AI/ML', color: '#ff6f00' },
  ai: { category: 'AI/ML', color: '#ff6f00' },
  tensorflow: { category: 'AI/ML', color: '#ff6f00' },
  pytorch: { category: 'AI/ML', color: '#ee4c2c' },
  openai: { category: 'AI/ML', color: '#412991' },
  langchain: { category: 'AI/ML', color: '#1c3c3c' },
  llm: { category: 'AI/ML', color: '#666666' },

  // Testing
  jest: { category: 'Testing', color: '#c21325' },
  cypress: { category: 'Testing', color: '#17202c' },
  playwright: { category: 'Testing', color: '#2ead33' },
  vitest: { category: 'Testing', color: '#729b1b' },
};

export default function TechStack({ repos }: TechStackProps) {
  // Extract all topics from repos
  const allTopics = repos.flatMap(repo => repo.topics || []);

  // Count occurrences
  const topicCounts: { [key: string]: number } = {};
  allTopics.forEach(topic => {
    const normalized = topic.toLowerCase();
    topicCounts[normalized] = (topicCounts[normalized] || 0) + 1;
  });

  // Sort by count and take top ones
  const sortedTopics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20);

  if (sortedTopics.length === 0) {
    return null;
  }

  // Group by category
  const categorized: { [category: string]: { topic: string; count: number; color: string }[] } = {};
  const uncategorized: { topic: string; count: number }[] = [];

  sortedTopics.forEach(([topic, count]) => {
    const info = techCategories[topic];
    if (info) {
      if (!categorized[info.category]) {
        categorized[info.category] = [];
      }
      categorized[info.category].push({ topic, count, color: info.color });
    } else {
      uncategorized.push({ topic, count });
    }
  });

  // Category order
  const categoryOrder = ['Frontend', 'Backend', 'Database', 'DevOps', 'Cloud', 'Mobile', 'Language', 'API', 'Styling', 'AI/ML', 'Testing'];

  return (
    <div className="space-y-4">
      {/* Categorized topics */}
      {categoryOrder.map(category => {
        const items = categorized[category];
        if (!items || items.length === 0) return null;

        return (
          <div key={category}>
            <h4 className="text-[10px] uppercase tracking-wider text-[var(--text-subtle)] mb-2 font-medium">
              {category}
            </h4>
            <div className="flex flex-wrap gap-2">
              {items.map(({ topic, count, color }) => (
                <a
                  key={topic}
                  href={`https://github.com/topics/${topic}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-primary)] hover:border-[var(--accent)] transition-all text-xs"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: color }}
                  />
                  <span className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                    {topic}
                  </span>
                  <span className="text-[10px] text-[var(--text-subtle)] font-mono">
                    {count}
                  </span>
                  <ExternalLink className="w-3 h-3 text-[var(--text-subtle)] opacity-0 group-hover:opacity-100 transition-opacity" />
                </a>
              ))}
            </div>
          </div>
        );
      })}

      {/* Uncategorized topics */}
      {uncategorized.length > 0 && (
        <div>
          <h4 className="text-[10px] uppercase tracking-wider text-[var(--text-subtle)] mb-2 font-medium">
            Other
          </h4>
          <div className="flex flex-wrap gap-2">
            {uncategorized.map(({ topic, count }) => (
              <a
                key={topic}
                href={`https://github.com/topics/${topic}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-tertiary)] border border-[var(--border-primary)] hover:border-[var(--border-secondary)] transition-all text-xs"
              >
                <span className="text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]">
                  {topic}
                </span>
                <span className="text-[10px] text-[var(--text-subtle)] font-mono">
                  {count}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

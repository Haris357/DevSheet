import { cn } from '@/lib/utils';
import { LucideIcon } from 'lucide-react';

interface StatBoxProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: 'default' | 'success' | 'accent' | 'warning';
}

export default function StatBox({ label, value, icon: Icon, variant = 'default' }: StatBoxProps) {
  const variantStyles = {
    default: {
      value: 'text-[var(--text-primary)]',
      icon: 'text-[var(--text-muted)]',
      glow: '',
    },
    success: {
      value: 'text-[var(--success)]',
      icon: 'text-[var(--success)]',
      glow: 'hover:shadow-[var(--glow-success)]',
    },
    accent: {
      value: 'text-[var(--accent)]',
      icon: 'text-[var(--accent)]',
      glow: 'hover:shadow-[var(--glow-accent)]',
    },
    warning: {
      value: 'text-[var(--warning)]',
      icon: 'text-[var(--warning)]',
      glow: 'hover:shadow-[0_0_20px_rgba(234,179,8,0.3)]',
    },
  };

  const styles = variantStyles[variant];

  return (
    <div
      className={cn(
        'stat-box group',
        styles.glow
      )}
    >
      {Icon && (
        <Icon
          className={cn(
            'w-5 h-5 mx-auto mb-2 opacity-60 group-hover:opacity-100 transition-all duration-300 group-hover:scale-110',
            styles.icon
          )}
          strokeWidth={1.5}
        />
      )}
      <div className={cn('stat-value', styles.value)}>
        {value}
      </div>
      <div className="stat-label">
        {label}
      </div>
    </div>
  );
}

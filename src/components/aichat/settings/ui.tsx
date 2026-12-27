import React from 'react';
import { cn } from '@/lib/utils';

/** Claude-style settings primitives: serif page title, hairline-separated sections and rows. */

export const SettingsPage = ({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) => (
  <div className="max-w-2xl">
    <h2 className="chat-serif text-2xl sm:text-[28px] leading-tight text-foreground">{title}</h2>
    {description && <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>}
    <div className="mt-6 sm:mt-8">{children}</div>
  </div>
);

export const SettingsSection = ({ title, aside, children }: { title?: string; aside?: React.ReactNode; children: React.ReactNode }) => (
  <section className="mb-8 last:mb-0">
    {(title || aside) && (
      <div className="flex items-center justify-between gap-3 mb-1">
        {title && <h3 className="text-base font-semibold text-foreground">{title}</h3>}
        {aside}
      </div>
    )}
    <div className="divide-y divide-border/70">{children}</div>
  </section>
);

export const SettingsRow = ({
  label, description, children, stacked = false,
}: { label: string; description?: string; children?: React.ReactNode; stacked?: boolean }) => (
  <div className={cn('py-4 flex gap-4', stacked ? 'flex-col' : 'flex-col sm:flex-row sm:items-center sm:justify-between')}>
    <div className="min-w-0">
      <p className="text-sm font-medium text-foreground">{label}</p>
      {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
    </div>
    {children && <div className={cn('shrink-0', stacked && 'w-full')}>{children}</div>}
  </div>
);

export const ProgressBar = ({ percent, tone = 'primary' }: { percent: number; tone?: 'primary' | 'danger' }) => (
  <div
    className="h-2.5 w-full rounded-full bg-muted overflow-hidden"
    role="progressbar"
    aria-valuenow={percent}
    aria-valuemin={0}
    aria-valuemax={100}
  >
    <div
      className={cn('h-full rounded-full transition-all duration-500', tone === 'danger' ? 'bg-destructive' : 'bg-primary')}
      style={{ width: `${Math.max(percent > 0 ? 2 : 0, percent)}%` }}
    />
  </div>
);

/** Segmented control (theme / language pickers). */
export function Segmented<T extends string>({
  value, options, onChange,
}: { value: T; options: { id: T; label: string; icon?: React.ComponentType<{ className?: string }> }[]; onChange: (v: T) => void }) {
  return (
    <div className="inline-flex rounded-xl bg-muted p-1 gap-1">
      {options.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => onChange(id)}
          className={cn(
            'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
            value === id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {Icon && <Icon className="w-4 h-4" />}
          {label}
        </button>
      ))}
    </div>
  );
}

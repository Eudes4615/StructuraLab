import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Sparkles,
  XCircle,
} from 'lucide-react';

export function StatusBadge({
  variant,
  label,
}: {
  variant: 'success' | 'warning' | 'error' | 'ai' | 'neutral';
  label: string;
}) {
  if (variant === 'success') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-light-success/30 dark:border-dark-success/30 bg-light-success-container/75 dark:bg-dark-success-container/45 text-light-on-success-container dark:text-dark-success text-xs font-medium whitespace-nowrap shrink-0"
      >
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (variant === 'warning') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-light-tertiary/35 dark:border-dark-tertiary/35 bg-amber-500/12 text-light-tertiary dark:text-dark-tertiary text-xs font-medium whitespace-nowrap shrink-0"
      >
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (variant === 'error') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-light-error/35 dark:border-dark-error/35 bg-light-error-container/75 dark:bg-dark-error-container/45 text-light-on-error-container dark:text-dark-error text-xs font-medium whitespace-nowrap shrink-0"
      >
        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  if (variant === 'ai') {
    return (
      <span
        role="status"
        className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-light-secondary/35 dark:border-dark-secondary/35 bg-light-secondary/10 dark:bg-dark-secondary/15 text-light-secondary dark:text-dark-secondary text-xs font-medium whitespace-nowrap shrink-0"
      >
        <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </span>
    );
  }
  return (
    <span
      role="status"
      className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant text-xs font-medium whitespace-nowrap shrink-0"
    >
      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

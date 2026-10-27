import type { ButtonHTMLAttributes } from 'react';

type ButtonSize = 'md' | 'sm';
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean; size?: ButtonSize };

const sizeClasses: Record<ButtonSize, string> = {
  md: 'min-h-12 px-5 py-3',
  sm: 'min-h-9 px-3.5 py-2',
};

export function Button({ loading = false, size = 'md', disabled, children, className = '', type = 'button', ...props }: ButtonProps) {
  return (
    <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined}
      className={`inline-flex ${sizeClasses[size]} items-center justify-center gap-2 rounded-xl bg-accent text-sm font-semibold text-on-accent transition hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60 ${className}`}>
      {loading && <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current/40 border-t-current motion-reduce:animate-none" />}
      {children}
    </button>
  );
}

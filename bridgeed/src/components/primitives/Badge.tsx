import { ReactNode } from 'react';
import { clsx } from 'clsx';

interface BadgeProps {
  children: ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info' | 'secondary' | 'tertiary';
  size?: 'sm' | 'md';
}

export function Badge({ children, variant = 'default', size = 'md' }: BadgeProps) {
  const variants = {
    default: 'bg-surface-container text-on-surface-variant',
    success: 'bg-green-100/80 text-green-800',
    warning: 'bg-amber-100/80 text-amber-800',
    error: 'bg-red-100/80 text-red-800',
    info: 'bg-brand-100/80 text-brand-800',
    secondary: 'bg-secondary-container text-on-secondary-container',
    tertiary: 'bg-tertiary-container text-on-tertiary-container'
  };
  
  const sizes = {
    sm: 'px-2.5 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm'
  };
  
  return (
    <span className={clsx(
      'inline-flex items-center rounded-full font-semibold label-sm',
      variants[variant],
      sizes[size]
    )}>
      {children}
    </span>
  );
}
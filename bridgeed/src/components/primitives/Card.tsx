import { ReactNode } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps {
  children: ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
  elevated?: boolean;
}

export function Card({ children, className, padding = 'md', onClick, elevated = false }: CardProps) {
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8'
  };

  return (
    <div
      className={twMerge(
        'rounded-2xl transition-all duration-300',
        elevated 
          ? 'bg-surface-container-lowest shadow-ambient' 
          : 'bg-surface-container-low ghost-border',
        paddingStyles[padding],
        onClick && 'cursor-pointer hover-lift hover:shadow-ambient-lg',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

interface CardHeaderProps {
  children: ReactNode;
  className?: string;
}

export function CardHeader({ children, className = '' }: CardHeaderProps) {
  return (
    <div className={clsx('font-serif text-headline-md text-primary', className)}>
      {children}
    </div>
  );
}

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return (
    <div className={clsx('text-body-md text-on-surface-variant', className)}>
      {children}
    </div>
  );
}

interface CardFooterProps {
  children: ReactNode;
  className?: string;
}

export function CardFooter({ children, className = '' }: CardFooterProps) {
  return (
    <div className={clsx('mt-6 pt-4', className)}>
      {children}
    </div>
  );
}
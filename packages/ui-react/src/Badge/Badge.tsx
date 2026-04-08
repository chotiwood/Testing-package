import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: ReactNode;
}

export function Badge({
  variant = 'default',
  size = 'md',
  children,
  className,
  ...props
}: BadgeProps) {
  const cls = ['asd-badge', `asd-badge--${variant}`, `asd-badge--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <span className={cls} {...props}>
      {children}
    </span>
  );
}

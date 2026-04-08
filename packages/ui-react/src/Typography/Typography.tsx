import type { HTMLAttributes, ReactNode } from 'react';

export type TypographyVariant =
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'h6'
  | 'body1'
  | 'body2'
  | 'caption';

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  children: ReactNode;
  as?: keyof JSX.IntrinsicElements;
}

const tagMap: Record<TypographyVariant, string> = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body1: 'p',
  body2: 'p',
  caption: 'span',
};

export function Typography({
  variant = 'body1',
  children,
  as,
  className,
  ...props
}: TypographyProps) {
  const Tag = (as || tagMap[variant]) as any;
  const cls = ['asd-typo', `asd-typo--${variant}`, className].filter(Boolean).join(' ');

  return (
    <Tag className={cls} {...props}>
      {children}
    </Tag>
  );
}

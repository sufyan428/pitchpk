import * as React from 'react';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg font-semibold ' +
    'transition-[background-color,color,box-shadow,transform] duration-150 ' +
    'disabled:pointer-events-none disabled:opacity-55 active:scale-[0.985] ' +
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-primary text-primary-foreground shadow-e2 hover:brightness-110 hover:shadow-e3',
        accent:
          'bg-accent text-accent-foreground shadow-e2 hover:brightness-110 hover:shadow-e3',
        outline:
          'border border-border bg-card text-foreground shadow-e1 hover:border-primary/45 hover:bg-secondary/60',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-secondary/70',
        ghost: 'text-muted-foreground hover:bg-secondary hover:text-foreground',
        destructive:
          'bg-destructive-soft text-destructive hover:bg-destructive hover:text-destructive-foreground',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-3 text-xs [&_svg]:size-4',
        md: 'h-10 px-4 text-sm [&_svg]:size-4',
        lg: 'h-12 px-6 text-[0.95rem] [&_svg]:size-5',
        icon: 'size-10 [&_svg]:size-[18px]',
        'icon-sm': 'size-9 [&_svg]:size-4',
      },
      block: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', block: false },
  },
);

type BaseProps = VariantProps<typeof buttonVariants> & {
  className?: string;
  loading?: boolean;
  children?: React.ReactNode;
};

export type ButtonProps = BaseProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;

export function Button({
  className,
  variant,
  size,
  block,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      // Screen readers should hear that the action is in flight, not just see a spinner.
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" aria-hidden /> : null}
      {children}
    </button>
  );
}

export type ButtonLinkProps = BaseProps &
  Omit<React.ComponentPropsWithoutRef<typeof Link>, 'color'>;

/** Same visual language as Button, but renders a real anchor for navigation. */
export function ButtonLink({
  className,
  variant,
  size,
  block,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    >
      {children}
    </Link>
  );
}

export { buttonVariants };

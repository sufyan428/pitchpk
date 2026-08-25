'use client';

import * as React from 'react';
import { AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const controlBase =
  'w-full rounded-lg border border-border bg-input text-foreground ' +
  'placeholder:text-muted-foreground/70 transition-[border-color,box-shadow,background-color] ' +
  'focus:border-primary focus:bg-card focus:outline-none focus:ring-4 focus:ring-ring/15 ' +
  'disabled:cursor-not-allowed disabled:opacity-60 ' +
  'aria-[invalid=true]:border-destructive aria-[invalid=true]:ring-destructive/15';

/* -------------------------------------------------------------------------- */
/* Field: label + control + hint/error, wired together for screen readers.     */
/* -------------------------------------------------------------------------- */

type FieldContextValue = {
  controlId: string;
  describedBy?: string;
  invalid: boolean;
};

const FieldContext = React.createContext<FieldContextValue | null>(null);

export function Field({
  label,
  hint,
  error,
  required,
  className,
  children,
  icon,
}: {
  label?: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  const controlId = React.useId();
  const hintId = `${controlId}-hint`;
  const errorId = `${controlId}-error`;
  const describedBy =
    [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(' ') ||
    undefined;

  return (
    <FieldContext.Provider
      value={{ controlId, describedBy, invalid: Boolean(error) }}
    >
      <div className={cn('space-y-1.5', className)}>
        {label ? (
          <label
            htmlFor={controlId}
            className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"
          >
            {icon}
            {label}
            {required ? (
              <span className="text-destructive" aria-hidden>
                *
              </span>
            ) : null}
          </label>
        ) : null}

        {children}

        {error ? (
          <p
            id={errorId}
            role="alert"
            className="flex items-start gap-1.5 text-xs font-medium text-destructive"
          >
            <AlertCircle className="mt-px size-3.5 shrink-0" aria-hidden />
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-xs text-muted-foreground">
            {hint}
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

function useFieldProps() {
  const ctx = React.useContext(FieldContext);
  if (!ctx) return {};
  return {
    id: ctx.controlId,
    'aria-describedby': ctx.describedBy,
    'aria-invalid': ctx.invalid || undefined,
  };
}

/* -------------------------------------------------------------------------- */
/* Controls                                                                   */
/* -------------------------------------------------------------------------- */

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  leadingIcon?: React.ReactNode;
  trailing?: React.ReactNode;
};

export function Input({
  className,
  leadingIcon,
  trailing,
  ...props
}: InputProps) {
  const fieldProps = useFieldProps();
  return (
    <div className="relative">
      {leadingIcon ? (
        <span
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground [&_svg]:size-[18px]"
          aria-hidden
        >
          {leadingIcon}
        </span>
      ) : null}
      <input
        {...fieldProps}
        className={cn(
          controlBase,
          'h-11 px-3.5 text-sm',
          leadingIcon && 'pl-11',
          trailing && 'pr-11',
          className,
        )}
        {...props}
      />
      {trailing ? (
        <span className="absolute right-2 top-1/2 -translate-y-1/2">
          {trailing}
        </span>
      ) : null}
    </div>
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const fieldProps = useFieldProps();
  return (
    <textarea
      {...fieldProps}
      className={cn(controlBase, 'min-h-24 resize-y px-3.5 py-3 text-sm', className)}
      {...props}
    />
  );
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  const fieldProps = useFieldProps();
  return (
    <select
      {...fieldProps}
      className={cn(controlBase, 'h-11 cursor-pointer px-3 text-sm', className)}
      {...props}
    >
      {children}
    </select>
  );
}

/** Character counter for the long-form pitch fields. */
export function CharCount({ value, max }: { value: string; max: number }) {
  const over = value.length > max;
  return (
    <span
      className={cn(
        'text-[11px] font-medium tabular-nums',
        over ? 'text-destructive' : 'text-muted-foreground',
      )}
    >
      {value.length}/{max}
    </span>
  );
}

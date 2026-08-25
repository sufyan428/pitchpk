'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIsMounted } from '@/lib/use-is-mounted';
import { Button } from '@/components/ui/button';

const FOCUSABLE =
  'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Accessible modal.
 *
 * Replaces the previous inline `fixed inset-0` divs, which could not be
 * dismissed with a keyboard, let focus escape to the page behind them, and
 * left the background scrollable on mobile.
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const panelRef = React.useRef<HTMLDivElement>(null);
  const mounted = useIsMounted();

  React.useEffect(() => {
    if (!open) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;

      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    // Defer so the panel exists before we move focus into it.
    const raf = requestAnimationFrame(() => {
      panelRef.current
        ?.querySelector<HTMLElement>(FOCUSABLE)
        ?.focus({ preventScroll: true });
    });

    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
      cancelAnimationFrame(raf);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-100 flex items-end justify-center p-0 sm:items-center sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
            onClick={onClose}
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className={cn(
              'relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-xl border border-border bg-popover text-popover-foreground shadow-e4 sm:rounded-xl',
              size === 'sm' && 'sm:max-w-sm',
              size === 'md' && 'sm:max-w-md',
              size === 'lg' && 'sm:max-w-lg',
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border/70 px-6 py-4">
              <div className="flex items-start gap-3">
                {icon ? (
                  <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary [&_svg]:size-[18px]">
                    {icon}
                  </span>
                ) : null}
                <div className="space-y-0.5">
                  <h2 className="font-display text-base font-bold">{title}</h2>
                  {description ? (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {description}
                    </p>
                  ) : null}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onClose}
                aria-label="Close dialog"
              >
                <X />
              </Button>
            </div>

            {children ? (
              <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
                {children}
              </div>
            ) : null}

            {footer ? (
              <div className="flex gap-3 border-t border-border/70 bg-secondary/30 px-6 py-4">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

/* -------------------------------------------------------------------------- */
/* Confirm dialog                                                             */
/* -------------------------------------------------------------------------- */

export type ConfirmOptions = {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
};

/**
 * Promise-based replacement for `window.confirm`, which is blocking,
 * unstyleable, and suppressible by the browser.
 *
 *   if (await confirm({ title: 'Delete this pitch?' })) { ... }
 */
export function useConfirm() {
  const [state, setState] = React.useState<
    (ConfirmOptions & { resolve: (value: boolean) => void }) | null
  >(null);
  const [busy, setBusy] = React.useState(false);

  const confirm = React.useCallback(
    (options: ConfirmOptions) =>
      new Promise<boolean>((resolve) => setState({ ...options, resolve })),
    [],
  );

  const settle = React.useCallback(
    (value: boolean) => {
      state?.resolve(value);
      setState(null);
      setBusy(false);
    },
    [state],
  );

  const dialog = (
    <Modal
      open={state !== null}
      onClose={() => settle(false)}
      title={state?.title ?? ''}
      description={state?.description}
      size="sm"
      footer={
        <>
          <Button
            variant="outline"
            block
            onClick={() => settle(false)}
            disabled={busy}
          >
            {state?.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            variant={state?.destructive ? 'destructive' : 'primary'}
            block
            loading={busy}
            onClick={() => {
              setBusy(true);
              settle(true);
            }}
          >
            {state?.confirmLabel ?? 'Confirm'}
          </Button>
        </>
      }
    />
  );

  return { confirm, dialog };
}

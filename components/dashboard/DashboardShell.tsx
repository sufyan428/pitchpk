'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  ChevronRight,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  PlusCircle,
  Search,
  Settings,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { formatPhone } from '@/lib/phone';
import { useSession } from '@/components/providers/session-provider';
import { ThemeToggle } from '@/components/providers/theme-provider';
import { Button, ButtonLink } from '@/components/ui/button';
import { Avatar, Badge } from '@/components/ui/primitives';

type NavItem = { label: string; href: string; icon: React.ReactNode };

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { profile, isPitcher, signOut } = useSession();
  const [drawerOpen, setDrawerOpen] = React.useState(false);

  const closeDrawer = React.useCallback(() => setDrawerOpen(false), []);

  const navItems: NavItem[] = React.useMemo(
    () => [
      { label: 'Overview', href: '/dashboard', icon: <LayoutDashboard /> },
      ...(isPitcher
        ? [
            {
              label: 'My pitches',
              href: '/dashboard/my-pitches',
              icon: <TrendingUp />,
            },
          ]
        : []),
      {
        label: isPitcher ? 'Explore ventures' : 'Browse pitches',
        href: '/dashboard/browse',
        icon: <Search />,
      },
      { label: 'Deal rooms', href: '/dashboard/rooms', icon: <MessageSquare /> },
      { label: 'Community', href: '/dashboard/community', icon: <Users /> },
      {
        label: 'Investor network',
        href: '/dashboard/investors',
        icon: <Briefcase />,
      },
      { label: 'Settings', href: '/dashboard/settings', icon: <Settings /> },
    ],
    [isPitcher],
  );

  /** `/dashboard` must not stay highlighted on every nested route. */
  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  const currentSection =
    [...navItems]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) => isActive(item.href))?.label ?? 'Workspace';

  const primaryAction = isPitcher ? (
    <ButtonLink href="/dashboard/my-pitches/new" size="sm" onClick={closeDrawer}>
      <PlusCircle />
      New pitch
    </ButtonLink>
  ) : (
    <ButtonLink href="/dashboard/browse" size="sm" onClick={closeDrawer}>
      <Search />
      Explore deals
    </ButtonLink>
  );

  const brand = (
    <Link
      href="/"
      onClick={closeDrawer}
      className="flex items-center gap-2.5"
      aria-label="PitchPK home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-primary font-display text-lg font-extrabold text-primary-foreground">
        P
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-xl font-bold text-primary">
          Pitch<span className="text-accent">PK</span>
        </span>
        <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Venture platform
        </span>
      </span>
    </Link>
  );

  const navList = (
    <nav className="flex-1 space-y-1 overflow-y-auto p-3">
      {navItems.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={closeDrawer}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold transition-colors [&_svg]:size-[18px]',
              active
                ? 'bg-primary text-primary-foreground shadow-e2'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
            )}
          >
            {item.icon}
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const userCard = (
    <div className="border-t border-border/70 p-3">
      <div className="mb-2 flex items-center gap-3 rounded-lg border border-border/70 bg-secondary/40 p-2.5">
        <Avatar name={profile.full_name} src={profile.avatar_url} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold">
            {profile.full_name ?? 'Member'}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {formatPhone(profile.phone_number) || 'PitchPK member'}
          </p>
        </div>
        <Badge tone={isPitcher ? 'primary' : 'accent'}>
          {isPitcher ? 'Founder' : 'Investor'}
        </Badge>
      </div>
      <Button
        variant="ghost"
        block
        size="sm"
        onClick={signOut}
        className="text-destructive hover:bg-destructive-soft hover:text-destructive"
      >
        <LogOut />
        Sign out
      </Button>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background md:flex-row">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-card/90 px-4 backdrop-blur-md md:hidden">
        {brand}
        <div className="flex items-center gap-2">
          {primaryAction}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <Menu />
          </Button>
        </div>
      </header>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-foreground/40 backdrop-blur-[2px]"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-full w-72 max-w-[82vw] flex-col border-r border-border bg-card shadow-e4"
            >
              <div className="flex items-center justify-between border-b border-border/70 p-4">
                {brand}
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={closeDrawer}
                  aria-label="Close navigation menu"
                >
                  <X />
                </Button>
              </div>
              {navList}
              <div className="px-3 pb-1">
                <ThemeToggle className="w-full justify-center" />
              </div>
              {userCard}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border/70 p-5">{brand}</div>
        {navList}
        <div className="px-3 pb-1">
          <ThemeToggle className="w-full justify-center" />
        </div>
        {userCard}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop sub-header: breadcrumb on the left, the single primary
            call to action on the right. Pages no longer repeat it. */}
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-4 border-b border-border bg-card/80 px-8 backdrop-blur-md md:flex">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">Workspace</span>
            <ChevronRight className="size-3.5 text-muted-foreground" />
            <span className="font-bold">{currentSection}</span>
          </nav>
          {primaryAction}
        </header>

        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}

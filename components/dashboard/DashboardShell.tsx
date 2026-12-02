'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  ChevronRight,
  Compass,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

import { cn } from '@/lib/utils';
import { formatMemberHandle } from '@/lib/phone';
import { useSession } from '@/components/providers/session-provider';
import { ThemeToggle } from '@/components/providers/theme-provider';
import { Button, ButtonLink } from '@/components/ui/button';
import { Avatar } from '@/components/ui/primitives';

type NavItem = { label: string; href: string; icon: React.ReactNode };

export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, isPitcher, signOut } = useSession();
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [quickQuery, setQuickQuery] = React.useState('');

  const closeDrawer = React.useCallback(() => setDrawerOpen(false), []);

  const navItems: NavItem[] = React.useMemo(
    () => [
      { label: 'Overview', href: '/dashboard', icon: <Home /> },
      ...(isPitcher
        ? [
            {
              label: 'My Pitches',
              href: '/dashboard/my-pitches',
              icon: <TrendingUp />,
            },
          ]
        : []),
      {
        label: isPitcher ? 'Explore' : 'Browse Deals',
        href: '/dashboard/browse',
        icon: <Compass />,
      },
      { label: 'Deal Rooms', href: '/dashboard/rooms', icon: <MessageSquare /> },
      { label: 'Community', href: '/dashboard/community', icon: <Users /> },
      { label: 'Investors', href: '/dashboard/investors', icon: <Briefcase /> },
      { label: 'Settings', href: '/dashboard/settings', icon: <Settings /> },
    ],
    [isPitcher],
  );

  const isActive = (href: string) =>
    href === '/dashboard' ? pathname === href : pathname.startsWith(href);

  const currentSection =
    [...navItems]
      .sort((a, b) => b.href.length - a.href.length)
      .find((item) => isActive(item.href))?.label ?? 'Overview';

  function handleQuickSearch(event: React.FormEvent) {
    event.preventDefault();
    const q = quickQuery.trim();
    router.push(
      q
        ? `/dashboard/browse?q=${encodeURIComponent(q)}`
        : '/dashboard/browse',
    );
  }

  const brand = (
    <Link
      href="/"
      onClick={closeDrawer}
      className="flex items-center gap-2.5"
      aria-label="PitchPK home"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-base font-extrabold text-primary-foreground">
        P
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-foreground">
          Pitch<span className="text-primary">PK</span>
        </span>
        <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">
          {isPitcher ? 'Founder studio' : 'Investor desk'}
        </span>
      </span>
    </Link>
  );

  const navList = (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2" aria-label="Workspace">
      <p className="px-3 pb-1.5 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
        Workspace
      </p>
      {navItems.map((item) => {
        const active = isActive(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={closeDrawer}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'group relative flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all [&_svg]:size-[17px]',
              active
                ? 'bg-sidebar-active font-semibold text-foreground shadow-e2'
                : 'text-foreground/75 hover:bg-sidebar-active/60 hover:text-foreground',
            )}
          >
            <span className="flex items-center gap-3">
              <span className={active ? 'text-primary' : 'text-foreground/60'}>
                {item.icon}
              </span>
              {item.label}
            </span>
            {active ? (
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );

  const calloutCard = (
    <div className="px-3 pb-3">
      <div className="rounded-2xl bg-accent-card p-4 text-center">
        <p className="text-sm font-bold text-foreground">
          {isPitcher ? 'Ready to raise?' : 'Active deal flow'}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {isPitcher
            ? 'Publish a structured pitch and connect directly with verified investors.'
            : 'Filter Pakistani startups by sector, ask, and equity.'}
        </p>
        <ButtonLink
          href={isPitcher ? '/dashboard/my-pitches/new' : '/dashboard/browse'}
          variant="accent"
          size="sm"
          block
          onClick={closeDrawer}
          className="mt-3"
        >
          {isPitcher ? (
            <>
              <Plus /> New pitch
            </>
          ) : (
            'Browse deals'
          )}
        </ButtonLink>
      </div>
    </div>
  );

  const userFooter = (
    <div className="border-t border-sidebar-border p-3">
      <div className="flex items-center gap-2.5 rounded-xl bg-sidebar-active/80 p-2.5">
        <Avatar name={profile.full_name} src={profile.avatar_url} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-bold text-foreground">
            {profile.full_name ?? 'Member'}
          </p>
          <p className="truncate text-[11px] text-muted-foreground">
            {formatMemberHandle(profile.phone_number, profile.full_name)}
          </p>
        </div>
        <button
          type="button"
          onClick={signOut}
          title="Sign out"
          aria-label="Sign out"
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive-soft hover:text-destructive"
        >
          <LogOut className="size-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-background md:flex-row">
      {/* Mobile Header */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between gap-3 border-b border-border bg-sidebar px-4 md:hidden">
        {brand}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="outline"
            size="icon-sm"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <Menu />
          </Button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-foreground/40"
              onClick={closeDrawer}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex h-full w-72 max-w-[82vw] flex-col border-r border-sidebar-border bg-sidebar shadow-e4"
            >
              <div className="flex items-center justify-between border-b border-sidebar-border p-4">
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
              {calloutCard}
              {userFooter}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>

      {/* Desktop Botanical Sage Sidebar */}
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex">
        <div className="p-5">{brand}</div>
        {navList}
        {calloutCard}
        {userFooter}
      </aside>

      {/* Main Warm Linen Canvas */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 hidden h-16 items-center justify-between gap-4 border-b border-border bg-background px-8 md:flex">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-medium">
            <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
              PitchPK
            </Link>
            <ChevronRight className="size-3.5 text-muted-foreground" />
            <span className="font-semibold text-foreground">{currentSection}</span>
          </nav>

          <div className="flex items-center gap-3">
            <form onSubmit={handleQuickSearch} className="relative w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="Search startups, sectors..."
                aria-label="Quick search startups"
                className="h-9 w-full rounded-full border border-border bg-card pl-9 pr-4 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
            </form>
            <ThemeToggle />
            <Avatar name={profile.full_name} src={profile.avatar_url} size="sm" />
          </div>
        </header>

        <main id="main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="mx-auto w-full max-w-6xl"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}

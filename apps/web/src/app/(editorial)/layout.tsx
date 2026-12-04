import type { ReactNode } from "react";
import Link from "next/link";
import { SITE_COPY } from "@/config/site-copy";

/**
 * V6 `(editorial)` shell (`00 §4.2`, `02 §2.1`, `D70`, `D74`):
 * Single-layer `58px` translucent sticky topbar with 6 primary channels + independent Empty Room (`/wander`),
 * right-side `检索 · 消息 · 昼夜/素纸 · 个人ID▾`, and Colophon (`EST. 2017`, `关于破晓`, `[ 返扉页 ]`).
 */
export default function EditorialLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { topbar, nav, colophon } = SITE_COPY.chrome;
  const { brandTitle } = SITE_COPY.prologue;

  return (
    <div
      data-shell="editorial"
      className="flex min-h-dvh flex-col bg-[var(--bg-editorial)] text-[var(--ink-primary)]"
    >
      <header className="sticky top-0 z-[100] h-[58px] border-b border-[var(--border-hair)] bg-[var(--bg-editorial)]">
        <div className="mx-auto flex h-full max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/home"
              aria-label={nav.brandHomeAriaLabel}
              className="inline-flex items-baseline gap-2 text-[var(--ink-primary)] no-underline"
            >
              <span className="font-[family-name:var(--font-display-serif)] text-[1.1rem] tracking-[0.03em]">
                {brandTitle}
              </span>
              <span
                lang="en"
                className="font-[family-name:var(--font-mono)] text-[0.7rem] tracking-[0.06em] text-[var(--ink-muted)]"
              >
                {topbar.estLabel}
              </span>
            </Link>

            <nav
              aria-label={nav.brandHomeAriaLabel}
              className="hidden items-center gap-5 font-[family-name:var(--font-body-serif)] text-[0.9rem] lg:flex"
            >
              <Link
                href="/powlshaw"
                className="text-[var(--ink-primary)] no-underline hover:underline"
              >
                {nav.powlshaw}
              </Link>
              <Link
                href="/events"
                className="text-[var(--ink-primary)] no-underline hover:underline"
              >
                {nav.events}
              </Link>
              <Link
                href="/reading"
                className="text-[var(--ink-primary)] no-underline hover:underline"
              >
                {nav.reading}
              </Link>
              <Link href="/lab" className="text-[var(--ink-primary)] no-underline hover:underline">
                {nav.lab}
              </Link>
              <Link
                href="/reviews"
                className="text-[var(--ink-primary)] no-underline hover:underline"
              >
                {nav.reviews}
              </Link>
              <Link
                href="/salon"
                className="text-[var(--ink-primary)] no-underline hover:underline"
              >
                {nav.salon}
              </Link>
              <span aria-hidden="true" className="h-3.5 w-px bg-[var(--border-hair)]" />
              <Link
                href="/wander"
                className="text-[var(--ink-secondary)] no-underline hover:underline"
              >
                {nav.wander}
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3 font-[family-name:var(--font-ui)] text-[0.78rem] font-medium text-[var(--ink-secondary)]">
            <Link
              href="/search"
              className="inline-flex min-h-[44px] items-center text-[var(--ink-secondary)] no-underline hover:underline lg:min-h-0"
            >
              {nav.search}
            </Link>
            <Link
              href="/inbox"
              className="hidden text-[var(--ink-secondary)] no-underline hover:underline lg:inline"
            >
              {nav.inbox}
            </Link>
            <span title={topbar.themeToggleAria} className="text-[var(--ink-muted)]">
              {topbar.themeLightFull}
            </span>
            <Link
              href="/login"
              className="hidden text-[var(--ink-secondary)] no-underline hover:underline lg:inline"
            >
              {nav.login}
            </Link>
            <span className="inline-flex min-h-[44px] items-center lg:hidden">
              {nav.mobileDrawerOpen}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-[var(--spacing-2)] sm:px-6">
        {children}
      </main>

      <footer className="border-t border-[var(--border-hair)] bg-[var(--bg-editorial)] py-[var(--spacing-2)]">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-[var(--spacing-h)] px-4 font-[family-name:var(--font-ui)] text-[0.8rem] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="m-0 text-[var(--ink-secondary)]">{colophon.foundedLabel}</p>
            <p className="m-0 text-[0.75rem]">{colophon.line1}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a href="/feed.xml" className="text-[var(--ink-muted)] no-underline hover:underline">
              {colophon.rssLabel}
            </a>
            <Link href="/about" className="text-[var(--ink-muted)] no-underline hover:underline">
              {colophon.aboutLabel}
            </Link>
            <Link href="/" className="text-[var(--ink-muted)] no-underline hover:underline">
              [ {colophon.backToPrologue} ]
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import type { ReactNode } from "react";
import Link from "next/link";
import { formatSiteCopy, SITE_COPY } from "@/config/site-copy";

/**
 * `(editorial)` shell (`02 §3.1–3.2`, `02 §R6`, `D45`, `D60`, `D63`):
 * Fixed `28px` issue eyebrow + `64px` main masthead (`92px` zero-CLS slot), zero icons,
 * pure `--bg-editorial` canvas (zero paper grain), and publication `Colophon` with `[ 返扉页 ]`.
 */
export default function EditorialLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { eyebrow, nav, colophon } = SITE_COPY.chrome;
  const { brandTitle, brandLatin } = SITE_COPY.prologue;
  const eyebrowStatus = formatSiteCopy(eyebrow.offseasonTemplate, { count: 0 });
  const colophonStats = formatSiteCopy(colophon.statsTemplate, { works: 0, words: 0 });

  return (
    <div
      data-shell="editorial"
      className="flex min-h-dvh flex-col bg-[var(--bg-editorial)] text-[var(--ink-primary)]"
    >
      <header className="sticky top-0 z-[100] h-[92px] border-b border-[var(--border-hair)] bg-[var(--bg-editorial)]">
        <div className="mx-auto flex h-[28px] max-w-[1200px] items-center justify-between border-b border-[var(--border-hair)] px-4 font-[family-name:var(--font-ui)] text-[0.75rem] text-[var(--ink-muted)] sm:px-6">
          <span className="truncate">{eyebrowStatus}</span>
          <div className="hidden items-center gap-3 lg:flex">
            <Link href="/wander" className="text-[var(--ink-muted)] no-underline hover:underline">
              [ {eyebrow.wanderLink} ]
            </Link>
            <span>[ {eyebrow.themeToggle} ]</span>
          </div>
        </div>

        <div className="mx-auto flex h-[64px] max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Link
            href="/home"
            aria-label={nav.brandHomeAriaLabel}
            className="inline-flex items-center gap-[var(--spacing-h)] text-[var(--ink-primary)] no-underline"
          >
            <span
              aria-hidden="true"
              className="inline-block h-6 w-6 bg-current transition-colors duration-100 hover:text-[var(--accent-vermilion)]"
              style={{ clipPath: "circle(50% at 50% 50%)" }}
            />
            <span className="font-[family-name:var(--font-display-serif)] text-[1.1rem] tracking-[0.03em]">
              {brandTitle}{" "}
              <span
                lang="en"
                className="tracking-[0.06em]"
                style={{ fontVariantCaps: "all-small-caps" }}
              >
                {brandLatin}
              </span>
            </span>
          </Link>

          <nav
            aria-label={nav.mobileDrawerTitle}
            className="hidden items-center gap-6 font-[family-name:var(--font-display-serif)] text-[0.95rem] lg:flex"
          >
            <Link
              href="/powlshaw"
              className="text-[var(--ink-primary)] no-underline hover:underline"
            >
              {nav.powlshaw}
            </Link>
            <Link href="/events" className="text-[var(--ink-primary)] no-underline hover:underline">
              {nav.events}
            </Link>
            <Link
              href="/reading"
              className="text-[var(--ink-primary)] no-underline hover:underline"
            >
              {nav.reading}
            </Link>
            <Link href="/salon" className="text-[var(--ink-primary)] no-underline hover:underline">
              {nav.salon}
            </Link>
            <Link
              href="/archive"
              className="text-[var(--ink-primary)] no-underline hover:underline"
            >
              {nav.archive}
            </Link>
          </nav>

          <div className="flex items-center gap-3 font-[family-name:var(--font-ui)] text-[0.8rem] text-[var(--ink-secondary)]">
            <span className="hidden lg:inline">[ {nav.search} ]</span>
            <span className="lg:hidden">[ {nav.searchCompact} ]</span>
            <Link
              href="/inbox"
              className="hidden text-[var(--ink-secondary)] no-underline hover:underline lg:inline"
            >
              [ {nav.inbox} ]
            </Link>
            <Link
              href="/desk"
              className="hidden text-[var(--ink-secondary)] no-underline hover:underline lg:inline"
            >
              [ {nav.desk} ]
            </Link>
            <span className="inline-flex min-h-[44px] items-center lg:hidden">
              [ {nav.mobileDrawerOpen} ]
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
            <p className="m-0 font-[family-name:var(--font-mono)] text-[0.75rem] tabular-nums">
              {colophonStats}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/feed.xml" className="text-[var(--ink-muted)] no-underline hover:underline">
              [ {colophon.rssLabel} ]
            </Link>
            <Link href="/about" className="text-[var(--ink-muted)] no-underline hover:underline">
              [ {colophon.aboutLabel} ]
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

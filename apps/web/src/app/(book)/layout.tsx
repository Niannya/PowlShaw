import type { ReactNode } from "react";
import Link from "next/link";
import { SITE_COPY } from "@/config/site-copy";

/**
 * V6 `(book)` immersive inner-book shell (`00 §4.2`, `02 §2.1`, `D74`):
 * Strictly scoped to `/works/[slug]*` and `/reading/[slug]/[chapter]`.
 * Pointer-aware `.ps-system-ui` reading eyebrow (`34px` fine / `44px` coarse) + `58px` main bar;
 * `< 640px` merged `48px` single-bar header; zero `headers()` / `cookies()` calls in layout.
 */
export default function BookLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { readerBar, nav, topbar } = SITE_COPY.chrome;
  const { brandTitle, brandLatin } = SITE_COPY.prologue;

  return (
    <div
      data-shell="book"
      className="flex min-h-dvh flex-col bg-[var(--bg-washi-frame)] text-[var(--ink-primary)]"
    >
      <header className="ps-system-ui sticky top-0 z-[102] border-b border-[var(--ws-accent)] bg-[var(--bg-washi-frame)]">
        {/* Mobile < 640px merged 48px single-bar immersive header */}
        <div className="flex h-[var(--reader-mobile-bar-h)] items-center justify-between px-3 font-[family-name:var(--font-ui)] text-[0.78rem] font-medium sm:hidden">
          <Link
            href="/home"
            className="inline-flex min-h-[44px] items-center text-[var(--ink-primary)] no-underline"
          >
            {readerBar.back}
          </Link>
          <span className="inline-flex min-h-[44px] items-center text-[var(--ink-secondary)]">
            {readerBar.standardPaper}
          </span>
          <span className="inline-flex min-h-[44px] items-center text-[var(--ink-muted)]">
            {readerBar.mobileToolsTrigger}
          </span>
        </div>

        {/* Desktop & Tablet >= 640px pointer-split reading eyebrow + 58px main bar */}
        <div className="hidden sm:block">
          <div className="mx-auto flex h-[var(--reader-eyebrow-h)] max-w-[1440px] items-center justify-between border-b border-[var(--border-hair)] px-6 font-[family-name:var(--font-ui)] text-[0.78rem] font-medium text-[var(--ink-secondary)]">
            <Link href="/home" className="text-[var(--ink-secondary)] no-underline hover:underline">
              {readerBar.back}
            </Link>
            <div className="flex items-center gap-4">
              <span>{readerBar.standardPaper}</span>
              <span title={readerBar.fontDecreaseAria}>{readerBar.fontDecrease}</span>
              <span title={readerBar.fontIncreaseAria}>{readerBar.fontIncrease}</span>
              <span title={topbar.themeToggleAria}>{topbar.themeLightFull}</span>
            </div>
          </div>

          <div className="z-[101] mx-auto flex h-[58px] max-w-[1440px] items-center justify-between bg-[var(--bg-editorial)] px-6">
            <Link
              href="/home"
              aria-label={nav.brandHomeAriaLabel}
              className="inline-flex items-center gap-[var(--spacing-h)] text-[var(--ink-primary)] no-underline"
            >
              <span className="font-[family-name:var(--font-display-serif)] text-[1.05rem] tracking-[0.03em]">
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

            <div className="flex items-center gap-4 font-[family-name:var(--font-ui)] text-[0.78rem] font-medium text-[var(--ink-secondary)]">
              <Link
                href="/search"
                className="text-[var(--ink-secondary)] no-underline hover:underline"
              >
                {nav.search}
              </Link>
              <Link
                href="/inbox"
                className="text-[var(--ink-secondary)] no-underline hover:underline"
              >
                {nav.inbox}
              </Link>
              <Link
                href="/desk"
                className="text-[var(--ink-secondary)] no-underline hover:underline"
              >
                {nav.upload}
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[808px] flex-1 px-0 py-0 sm:my-[var(--spacing-1)]">
        <div className="min-h-[60dvh] bg-[var(--bg-book-page)] px-5 py-[var(--spacing-2)] lg:border lg:border-[var(--border-hair)] lg:px-[var(--page-padding-inline)] lg:pt-[var(--page-padding-top)] lg:pb-[var(--page-padding-bottom)]">
          {children}
        </div>
      </main>
    </div>
  );
}

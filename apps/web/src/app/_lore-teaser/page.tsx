import type { Metadata } from "next";
import Link from "next/link";
import { SITE_COPY } from "@/config/site-copy";

export const metadata: Metadata = {
  title: SITE_COPY.pages.lore.teaserTitle,
  description: SITE_COPY.pages.lore.teaserDescription,
  robots: { index: false, follow: false },
};

/**
 * Internal render shell for `/lore` entry when `lore.mode === 'teaser_gray_test'` (`08 §3.2`, `P0-10`, `D52`).
 * Rewritten at first byte by `src/proxy.ts` with HTTP `200` + `noindex`; contains zero lore entry data.
 */
export default function InternalLoreTeaserPage() {
  const loreCopy = SITE_COPY.pages.lore;

  return (
    <main className="mx-auto flex min-h-dvh max-w-[42rem] flex-col items-center justify-center bg-[var(--bg-editorial)] px-6 py-[var(--spacing-3)] text-center text-[var(--ink-primary)]">
      <svg
        aria-hidden="true"
        viewBox="0 0 64 64"
        className="mb-[var(--spacing-1)] h-16 w-16 text-[var(--ink-secondary)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      >
        <circle cx="32" cy="32" r="26" strokeDasharray="2 3" />
        <path d="M38 12A20 20 0 1 0 50 44A16 16 0 1 1 38 12Z" />
      </svg>

      <p className="m-0 font-[family-name:var(--font-ui)] text-[0.8rem] tracking-[0.14em] text-[var(--ink-muted)]">
        {loreCopy.teaserEyebrow}
      </p>
      <h1 className="mt-[var(--spacing-h)] mb-0 font-[family-name:var(--font-display-serif)] text-[1.95rem] font-normal tracking-[0.03em]">
        {loreCopy.teaserTitle}
      </h1>
      <p className="mt-[var(--spacing-h)] mb-[var(--spacing-2)] max-w-[30rem] font-[family-name:var(--font-marginalia)] text-[var(--ink-secondary)]">
        {loreCopy.teaserDescription}
      </p>

      <Link
        href="/home"
        className="inline-flex min-h-[44px] items-center font-[family-name:var(--font-ui)] text-[0.85rem] text-[var(--ink-secondary)] no-underline hover:underline"
      >
        [ {loreCopy.teaserBackHome} ]
      </Link>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { PROLOGUE_EPIGRAPH_INIT_SCRIPT, PROLOGUE_EPIGRAPH_LEAD } from "@powlshaw/contracts";
import { DEFAULT_EPIGRAPH_POOL, SITE_COPY } from "@/config/site-copy";

export const metadata: Metadata = {
  title: {
    absolute: SITE_COPY.chrome.siteTitle,
  },
  description: SITE_COPY.prologue.brandSubtitle,
  robots: { index: true, follow: true },
};

export default function ProloguePage() {
  const copy = SITE_COPY.prologue;
  const fallbackEpigraph = DEFAULT_EPIGRAPH_POOL[0];
  const hasLead = fallbackEpigraph.startsWith(PROLOGUE_EPIGRAPH_LEAD);
  const initialLead = hasLead ? PROLOGUE_EPIGRAPH_LEAD : "";
  const initialBody = hasLead
    ? fallbackEpigraph.slice(PROLOGUE_EPIGRAPH_LEAD.length)
    : fallbackEpigraph;
  const serializedPool = JSON.stringify(DEFAULT_EPIGRAPH_POOL).replace(/</g, "\\u003c");

  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-6 sm:px-10">
      <div className="flex justify-end font-[family-name:var(--font-ui)] text-[0.8rem] font-medium tracking-[0.02em] text-[var(--ink-muted)]">
        <span title={copy.themeSwitchAriaLabel}>
          [ {copy.themeLightLabel} / {copy.themeDarkLabel} ]
        </span>
      </div>

      <section className="mx-auto flex w-full max-w-[38rem] flex-col items-center text-center">
        <div
          role="img"
          aria-label={copy.sealAriaLabel}
          className="mb-[var(--spacing-h)] h-12 w-12 bg-[var(--ink-primary)] sm:h-14 sm:w-14"
          style={{ clipPath: "circle(50% at 50% 50%)" }}
        />

        <h1 className="m-0 font-[family-name:var(--font-display-serif)] text-[1.95rem] font-normal tracking-[0.03em] text-[var(--ink-primary)]">
          <span>{copy.brandTitle}</span>{" "}
          <span
            lang="en"
            className="tracking-[0.06em]"
            style={{ fontVariantCaps: "all-small-caps" }}
          >
            {copy.brandLatin}
          </span>
        </h1>

        <p
          id="ps-epigraph"
          data-epigraph-index="0"
          suppressHydrationWarning
          className="my-[var(--spacing-1)] flex min-h-[calc(2*var(--lh))] max-w-[28rem] items-center justify-center font-[family-name:var(--font-marginalia)] text-[0.95rem]"
        >
          <span>
            <span
              id="ps-epigraph-lead"
              className="text-[var(--ink-muted)]"
              suppressHydrationWarning
            >
              {initialLead}
            </span>
            <span
              id="ps-epigraph-body"
              className="text-[var(--ink-primary)]"
              suppressHydrationWarning
            >
              {initialBody}
            </span>
          </span>
        </p>
        <script
          id="ps-epigraph-pool"
          type="application/json"
          dangerouslySetInnerHTML={{ __html: serializedPool }}
        />
        <script dangerouslySetInnerHTML={{ __html: PROLOGUE_EPIGRAPH_INIT_SCRIPT }} />

        <nav
          aria-label={copy.brandSubtitle}
          className="mt-[var(--spacing-h)] flex flex-col items-center gap-[var(--spacing-h)] font-[family-name:var(--font-body-serif)] text-[0.875rem] font-medium"
        >
          <Link
            href="/home"
            className="inline-flex min-h-[44px] min-w-[196px] items-center justify-center border border-[var(--ink-primary)] px-6 text-[var(--ink-primary)] no-underline transition-colors duration-150 hover:bg-[var(--bg-subtle)]"
          >
            {copy.primaryActionLabel}
          </Link>
          <Link
            href="/wander"
            className="inline-flex min-h-[44px] min-w-[196px] items-center justify-center border border-[var(--border-control)] px-6 text-[var(--ink-secondary)] no-underline transition-colors duration-150 hover:bg-[var(--bg-subtle)]"
          >
            {copy.secondaryActionLabel}
          </Link>
        </nav>
      </section>

      <footer
        lang="en"
        className="text-center font-[family-name:var(--font-mono)] text-[0.75rem] tracking-[0.08em] text-[var(--ink-muted)] tabular-nums"
      >
        {copy.colophonLabel}
      </footer>
    </main>
  );
}

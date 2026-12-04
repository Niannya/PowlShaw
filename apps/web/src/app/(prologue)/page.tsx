import { ViewTransition } from "react";
import type { Metadata } from "next";
import { DEFAULT_EPIGRAPH_POOL, formatSiteCopy, SITE_COPY } from "@/config/site-copy";
import { PrologueEpigraph } from "@/components/editorial/PrologueEpigraph";
import { BrandMark } from "@/components/primitives/BrandMark";
import { GateFrameButton } from "@/components/primitives/GateFrameButton";
import { ThemeToggleButton } from "@/components/primitives/ThemeToggleButton";

export const metadata: Metadata = {
  title: {
    absolute: SITE_COPY.chrome.siteTitle,
  },
  description: SITE_COPY.prologue.brandSubtitle,
  robots: { index: true, follow: true },
};

export default function ProloguePage() {
  const copy = SITE_COPY.prologue;
  const colophonLine = formatSiteCopy(copy.colophonTemplate, { count: 0 });

  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-5 sm:px-10">
      <div className="flex justify-end">
        <ThemeToggleButton variant="prologue" />
      </div>

      <section className="mx-auto flex w-full max-w-[38rem] flex-col items-center text-center">
        <div className="mb-[var(--spacing-h)] scale-[0.86] sm:scale-100">
          <BrandMark
            size={56}
            enableViewTransition
            interactiveHover={false}
            ariaLabel={copy.sealAriaLabel}
          />
        </div>

        <ViewTransition name="ps-brand-wordmark" share="ps-bird-morph" default="none">
          <h1 className="m-0 w-fit font-[family-name:var(--font-display-serif)] text-[1.95rem] font-normal tracking-[0.03em] text-[var(--ink-primary)]">
            <span>{copy.brandTitle}</span>{" "}
            <span
              lang="en"
              className="tracking-[0.06em]"
              style={{ fontVariantCaps: "all-small-caps" }}
            >
              {copy.brandLatin}
            </span>
          </h1>
        </ViewTransition>

        <PrologueEpigraph pool={DEFAULT_EPIGRAPH_POOL} />

        <nav
          aria-label={copy.brandSubtitle}
          className="mt-[var(--spacing-h)] flex flex-col items-center gap-[var(--spacing-h)] sm:flex-row sm:gap-6"
        >
          <GateFrameButton href="/home" variant="primary" birdReturnTransition>
            {copy.primaryActionLabel}
          </GateFrameButton>
          <GateFrameButton href="/wander" variant="secondary" birdReturnTransition>
            {copy.secondaryActionLabel}
          </GateFrameButton>
        </nav>
      </section>

      <footer
        lang="en"
        className="text-center font-[family-name:var(--font-mono)] text-[0.75rem] tracking-[0.08em] text-[var(--ink-muted)] tabular-nums"
      >
        {colophonLine}
      </footer>
    </main>
  );
}

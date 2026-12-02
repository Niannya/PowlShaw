import type { Metadata } from "next";
import Link from "next/link";
import { SITE_COPY } from "@/config/site-copy";

export const metadata: Metadata = {
  title: SITE_COPY.pages.home.offseasonTitle,
  description: SITE_COPY.chrome.siteDescription,
  robots: { index: true, follow: true },
};

export default function QuarterlyHomePage() {
  const copy = SITE_COPY.pages.home;

  return (
    <div className="flex flex-col gap-[var(--spacing-3)]">
      <section className="flex min-h-[clamp(420px,62vh,640px)] flex-col justify-between border-b border-[var(--border-hair)] pb-[var(--spacing-1)]">
        <div className="flex items-start justify-between">
          <span
            lang="en"
            className="font-[family-name:var(--font-display-serif)] text-[clamp(88px,14vw,176px)] leading-none font-light tracking-[-0.015em] text-[var(--ink-secondary)]"
          >
            000
          </span>
          <span className="font-[family-name:var(--font-ui)] text-[0.8rem] tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.offseasonEyebrow}
          </span>
        </div>

        <div className="max-w-[42rem]">
          <h1 className="m-0 font-[family-name:var(--font-display-serif)] text-[2.44rem] font-normal tracking-[0.03em] text-[var(--ink-primary)]">
            {copy.offseasonTitle}
          </h1>
          <p className="mt-[var(--spacing-h)] mb-0 text-[var(--ink-secondary)]">
            {copy.offseasonLead}
          </p>
          <div className="mt-[var(--spacing-1)] flex flex-wrap gap-4 font-[family-name:var(--font-ui)] text-[0.85rem]">
            <Link
              href="/archive"
              className="text-[var(--ink-primary)] no-underline hover:underline"
            >
              [ {copy.viewAllWorksLink} ]
            </Link>
          </div>
        </div>

        <div className="border-t border-[var(--border-hair)] pt-[var(--spacing-h)] font-[family-name:var(--font-marginalia)] text-[0.85rem] text-[var(--ink-secondary)]">
          <span className="mr-3 font-[family-name:var(--font-ui)] text-[var(--ink-muted)]">
            「{copy.clockLabel}」
          </span>
          <span>{copy.clockFallbackQuote}</span>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-[var(--spacing-1)] border-t-2 border-[var(--ink-primary)] pt-[var(--spacing-1)] lg:grid-cols-12">
        <div className="lg:col-span-3">
          <h2 className="m-0 font-[family-name:var(--font-display-serif)] text-[0.8rem] font-normal tracking-[0.14em] text-[var(--ink-muted)]">
            {copy.recentWorksEyebrow}
          </h2>
        </div>
        <div className="lg:col-span-9">
          <p className="m-0 border-b border-[var(--border-hair)] pb-[var(--spacing-h)] text-[var(--ink-muted)]">
            {SITE_COPY.empty.homeRecentWorks}
          </p>
        </div>
      </section>
    </div>
  );
}

import type { ReactNode } from "react";
import { Colophon } from "@/components/editorial/Colophon";
import { EditorialHeader } from "@/components/editorial/EditorialHeader";

/**
 * `(editorial)` shell (`02 §3.1–3.2`, `02 §R6`, `D45`, `D60`, `D63`):
 * Fixed `28px` issue eyebrow + `64px` main masthead (`92px` zero-CLS slot), zero icons,
 * pure `--bg-editorial` canvas (zero paper grain), and publication `Colophon` with `[ 返扉页 ]`.
 * Zero `headers()` / `cookies()` calls in layout to preserve `cacheComponents` static shells.
 */
export default function EditorialLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div
      data-shell="editorial"
      className="flex min-h-dvh flex-col bg-[var(--bg-editorial)] text-[var(--ink-primary)]"
    >
      <EditorialHeader />
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-[var(--spacing-2)] sm:px-6">
        {children}
      </main>
      <Colophon />
    </div>
  );
}

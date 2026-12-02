import type { ReactNode } from "react";

/**
 * `(prologue)` shell (`02 §3.1`, `09 §3.0`, `D66`):
 * Full-screen pure `--bg-editorial` canvas (`100dvh`, zero paper grain), hiding global masthead & colophon.
 */
export default function PrologueLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div
      data-shell="prologue"
      className="min-h-dvh bg-[var(--bg-editorial)] text-[var(--ink-primary)]"
    >
      {children}
    </div>
  );
}

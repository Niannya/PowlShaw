import type { ReactNode } from "react";
import { BookShellFrame } from "@/components/book/BookShellFrame";

/**
 * `(book)` immersive inner-book shell (`02 §3.1–3.2`, `02 §R6`, `D45`, `D57`, `D64`):
 * Pointer-aware `.ps-system-ui` reading bar (`34px` fine / `44px` coarse + `64px` main masthead;
 * `< 640px` merged `48px` single-bar header) above `--bg-washi-frame` and `0px` `--bg-book-page`.
 * Zero `headers()` / `cookies()` calls in layout to preserve `cacheComponents` static shells.
 */
export default function BookLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <BookShellFrame>{children}</BookShellFrame>;
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { THEME_INIT_SCRIPT } from "@powlshaw/contracts";
import { SITE_COPY } from "@/config/site-copy";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE_COPY.chrome.siteTitle,
    template: `%s · ${SITE_COPY.prologue.brandTitle} ${SITE_COPY.prologue.brandLatin}`,
  },
  description: SITE_COPY.chrome.siteDescription,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light dark" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "School Influence Discovery | EDXSO",
  description: "From a search phrase to relevant school-network relationships, with evidence-linked results.",
  other: { "page-type": "software", "site-kind": "software" },
  openGraph: {
    title: "School Influence Discovery | EDXSO",
    description: "Discover the conversation. Understand the people. Trace every result.",
    type: "website",
  },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-type="software" data-ground="sage">
      {/* Browser extensions can add attributes to body before React hydrates. */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

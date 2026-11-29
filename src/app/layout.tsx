import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnimatedNav } from "@/shared/ui/navigation-menu";
import { GlobalGrid } from "@/shared/ui/global-grid";
import { PageTransition } from "@/shared/ui/page-transition";
import { portfolioThemeScript } from "@/shared/lib/portfolio-theme";
import content from "@/content/portfolio-content.json";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: content.site.metadata.title,
  description: content.site.metadata.description,
  openGraph: {
    title: content.site.metadata.title,
    description: content.site.metadata.openGraphDescription,
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`} data-scroll-behavior="smooth" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: portfolioThemeScript }} />
      </head>
      <body className="min-h-screen bg-background text-foreground">
        <GlobalGrid />
        <AnimatedNav items={content.site.navigation} />
        <PageTransition>{children}</PageTransition>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { TopBar } from "@/components/TopBar";
import { getModules } from "@/lib/content";
import { StoreProvider } from "@/store/StoreProvider";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display" });
const body = Atkinson_Hyperlegible({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-body" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: { default: "Tracewise: AI Engineering, step by step", template: "%s | Tracewise" },
  description: "Interactive, visual lessons for becoming an AI engineer. Week 1: Python Essentials for AI.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#F3F5F8" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const current = (await getModules()).find((m) => m.live);
  const learnHref = current ? `/modules/${current.id}` : "/";
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <a className="sr-only" href="#main">Skip to content</a>
        <StoreProvider>
          <TopBar learnHref={learnHref} interviewHref={current ? `${learnHref}/interview` : "/"} />
          {children}
        </StoreProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CV Studio - Built by Liran Zehavi",
  description:
    "CV Studio by Liran Zehavi: a calm, local-first job search and interview tool. Company radar and Gmail sync, fact-locked CVs, an invisible macOS teleprompter, and a stereo interview recorder. Your own API key, local Ollama, or no AI at all.",
  authors: [{ name: "Liran Zehavi", url: "https://www.linkedin.com/in/liranzehavi/" }],
  creator: "Liran Zehavi",
  openGraph: {
    title: "CV Studio - Built by Liran Zehavi",
    description:
      "A local-first job search and interview system built by Liran Zehavi. Company radar, fact-locked CVs, an invisible interview HUD, and a stereo recorder that never leaves your machine.",
    siteName: "CV Studio by Liran Zehavi",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "CV Studio - Built by Liran Zehavi",
    description: "The job search & interview system that never leaves your machine. Built by Liran Zehavi.",
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* gate scroll reveals on JS so content is never hidden without it */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}

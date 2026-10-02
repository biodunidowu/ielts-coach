import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "IELTS Coach — Personal IELTS Preparation",
  description:
    "Assess → Practice → Get Feedback → Identify Weaknesses → Practice Again. A personal IELTS coach for Writing and Speaking feedback plus Reading and Listening practice.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-ink/10">
          <div className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink/50 sm:px-6">
            AI feedback is an estimated practice band, not an official IELTS score.
          </div>
        </footer>
      </body>
    </html>
  );
}

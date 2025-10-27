import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ATS Resume Checker - Optimize Your Resume for Applicant Tracking Systems",
  description: "Free ATS resume checker tool. Analyze your resume against job descriptions and get instant feedback to improve your ATS compatibility score.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-linear-to-br from-slate-950 via-slate-900 to-slate-950 min-h-screen`}
      >
        {children}
      </body>
    </html>
  );
}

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

export const metadata = {
  title: "HireVisionAI – AI-Powered Automated Interview Platform",
  description: "Conduct automated AI voice and video interviews, monitor candidate screen focus and integrity, and generate comprehensive AI assessment reports for HR teams.",
  keywords: [
    "HireVisionAI",
    "AI Interview Platform",
    "Automated Video Interview",
    "Candidate Assessment",
    "Screen Focus Monitoring",
    "HR Tech",
    "Recruitment Intelligence"
  ],
  authors: [{ name: "HireVisionAI Team" }]
};

export const viewport = {
  themeColor: "#FFFFFF",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-white text-[#0F172A] selection:bg-[#1646E5]/15 selection:text-[#1646E5]">
        {children}
      </body>
    </html>
  );
}

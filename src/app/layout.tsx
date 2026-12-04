import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MedWallet — Offline-First Micro-Health Wallet",
  description: "Instant-Claim HMO & Healthcare Wallet for Nigeria",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "MedWallet",
  },
};

export const viewport: Viewport = {
  themeColor: "#059669",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try { if (localStorage.getItem('medwallet-theme') === 'dark') { document.documentElement.dataset.theme = 'dark'; document.documentElement.classList.add('dark'); } } catch (_) {}",
          }}
        />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
      </head>
      <body className="bg-black-rich text-white antialiased min-h-screen flex flex-col justify-between">
        <div
          hidden
          dangerouslySetInnerHTML={{
            __html:
              "<!-- THESIS: The care record connects coverage, wallet activity, and encounters across roles; it refuses a wall of dashboard cards. OWN-WORLD: A light-first clinic treatment folio in cool record stock, ruled fields, green status ink, and clear system typography. STORY: Enrollees confirm cover and find care; providers process visits; operations reconcile the same record. FIRST VIEWPORT: Member coverage and wallet figures lead, followed by the next care action and recent encounter record. FORM: Clinic treatment-book folio, grounded direction 3, seed 15c77cf3; chronological record with indexed role sections. -->",
          }}
        />
        {children}
      </body>
    </html>
  );
}

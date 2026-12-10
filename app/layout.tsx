import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { getSiteUrl } from "@/lib/site-url";
// @ts-ignore: CSS module declarations are not available in this workspace.
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Cozy Coffee — A global coffee community",
    template: "%s | Cozy Coffee"
  },
  description: "A global coffee community for discovering shops, conversations, and rituals.",
  metadataBase: new URL(getSiteUrl()),
  applicationName: "Cozy Coffee",
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Cozy Coffee",
    title: "Cozy Coffee — A global coffee community",
    description: "Discover coffee shops, learn about coffee, and join warm conversations.",
    images: [{ url: "/coffee/typica.png", width: 1200, height: 630, alt: "Coffee beans from the Cozy Coffee encyclopedia" }]
  },
  twitter: {
    card: "summary_large_image",
    title: "Cozy Coffee — A global coffee community",
    description: "Discover coffee shops, learn about coffee, and join warm conversations.",
    images: ["/coffee/typica.png"]
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* Anti-FOUC: apply stored theme before first paint */}
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('cozy-theme');var d=window.matchMedia('(prefers-color-scheme:dark)').matches;if(t==='dark'||(t===null&&d)){document.documentElement.classList.add('dark')}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


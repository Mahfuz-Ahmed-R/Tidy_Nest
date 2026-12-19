import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, IBM_Plex_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScrollHelpers } from "@/components/ScrollHelpers";
import { getPosts, SITE_URL } from "@/lib/supabase";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
});

const DEFAULT_TITLE = "Tidy Nest — Small-Space & Renter-Friendly Home Organization";
const DEFAULT_DESC =
  "Tidy Nest — small-space and renter-friendly home organization ideas, declutter checklists and reset routines. One room, one budget, clear steps and measured sizes.";
const DEFAULT_OG_IMAGE =
  "https://uienjtdtsyeppurzwqwt.supabase.co/storage/v1/object/public/tidy-nest-images/drawer.webp";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESC,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    type: "website",
    url: `${SITE_URL}/`,
    siteName: "Tidy Nest",
    locale: "en_US",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: "Open kitchen drawer with wooden dividers sorting cutlery, spoons, forks and knives into neat sections",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    images: [DEFAULT_OG_IMAGE],
  },
  icons: {
    icon: "data:,",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const posts = await getPosts();

  return (
    <html lang="en" className={`${cormorant.variable} ${manrope.variable} ${ibmPlexMono.variable}`}>
      <head>
        {/* Priority 2 staging: legacy #post-<slug> routing before paint/analytics.
            Homepage only. Appends window.location.search raw (byte-for-byte);
            unknown slugs resolve to the post route's 404. Other hashes untouched. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{if(window.location.pathname!=='/')return;var m=/^#post-([A-Za-z0-9._~-]+)$/.exec(window.location.hash||'');if(!m)return;window.location.replace('/post/'+m[1]+window.location.search);}catch(e){}})();",
          }}
        />
        <link rel="preconnect" href="https://uienjtdtsyeppurzwqwt.supabase.co" />
      </head>
      <body>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-L6LC8ZDF56"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-L6LC8ZDF56');
          `}
        </Script>
        <Script
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-3076310103347341"
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />

        <Header posts={posts} />
        <main>{children}</main>
        <Footer />
        <ScrollHelpers />
              <Analytics />
      </body>
    </html>
  );
}

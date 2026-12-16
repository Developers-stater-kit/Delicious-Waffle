import type { Metadata } from 'next';
import '@/styles/global.css';
import '@/styles/sections.css';
import '@/styles/hero-marquee.css';
import '@/styles/story.css';
import '@/styles/menu.css';
import '@/styles/sections-lower.css';
import '@/styles/reviews-ig.css';
import '@/styles/admin.css';

export const metadata: Metadata = {
  title: 'DeliciousHouse — Waffles · Coffee · Good chaos',
  description:
    'Crisp edges, soft centres, big mood. Fresh Belgian waffles pressed hot to order at DeliciousHouse.',
};

const GOOGLE_FONTS_URL =
  'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,700..800&family=Fraunces:ital,opsz,wght@1,9..144,700&family=Manrope:wght@400;500;600&family=Space+Grotesk:wght@700&display=swap';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_URL} />
      </head>
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('dh-theme');if(t==='dark'||t==='light'){document.documentElement.setAttribute('data-theme',t);}else if(window.matchMedia('(prefers-color-scheme:dark)').matches){document.documentElement.setAttribute('data-theme','dark');}}catch(e){}})();`,
          }}
        />
        {children}
      </body>
    </html>
  );
}

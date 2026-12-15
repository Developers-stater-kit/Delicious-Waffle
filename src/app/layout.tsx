import type { Metadata } from 'next';
import {
  Bricolage_Grotesque,
  Fraunces,
  Manrope,
  Space_Grotesk,
} from 'next/font/google';
import '@/styles/global.css';
import '@/styles/sections.css';
import '@/styles/hero-marquee.css';
import '@/styles/story.css';
import '@/styles/menu.css';
import '@/styles/sections-lower.css';
import '@/styles/reviews-ig.css';
import '@/styles/admin.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-manrope',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['700'],
  style: ['italic'],
  variable: '--font-fraunces',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'DeliciousHouse — Waffles · Coffee · Good chaos',
  description:
    'Crisp edges, soft centres, big mood. Fresh Belgian waffles pressed hot to order at DeliciousHouse.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${manrope.variable} ${spaceGrotesk.variable} ${fraunces.variable}`}
      suppressHydrationWarning
    >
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

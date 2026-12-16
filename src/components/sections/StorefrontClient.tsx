'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { markStorefrontVisited } from '@/lib/navigation/introState';
import { useLenisScroll } from '@/animations/useLenisScroll';
import { usePointerEffects } from '@/animations/usePointerEffects';
import {
  useHeadingReveal,
  useInstagramAndFooterReveal,
} from '@/animations/useSectionReveals';
import { CartDrawer } from '@/components/ui/CartDrawer';
import { CartToast } from '@/components/ui/CartToast';
import { MobileOrderBar } from '@/components/ui/MobileOrderBar';
import { CartProvider } from '@/lib/cart/CartContext';
import type { FullStorefrontPayload } from '@/lib/cms/types';
import { ThemeProvider } from '@/lib/theme/ThemeContext';
import { AboutSection } from './AboutSection';
import { CrossingMarquees } from './CrossingMarquees';
import { FindUsSection } from './FindUsSection';
import { FooterSection } from './FooterSection';
import { HeroSection } from './HeroSection';
import { InstagramWall } from './InstagramWall';
import { Loader } from './Loader';
import { MenuSection } from './MenuSection';
import { Navbar } from './Navbar';
import { ReviewsSection } from './ReviewsSection';
import { SignatureStory } from './SignatureStory';

export function StorefrontClient({ data }: { data: FullStorefrontPayload }) {
  const mainRef = useRef<HTMLDivElement>(null);
  const igRef = useRef<HTMLElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const [heroReady, setHeroReady] = useState(false);
  const handleLoaderExit = useCallback(() => setHeroReady(true), []);

  useEffect(() => {
    markStorefrontVisited();
  }, []);

  useLenisScroll(progressBarRef);
  usePointerEffects(cursorRef);
  useHeadingReveal(mainRef);
  useInstagramAndFooterReveal(igRef, footerRef);

  return (
    <ThemeProvider>
      <CartProvider>
        <div ref={progressBarRef} className="dh-scroll-progress" aria-hidden="true" />
        <div ref={cursorRef} className="dh-cursor" aria-hidden="true" />

        <Loader
          brandName={data.site.brand.name}
          tagline={data.site.brand.tagline}
          onExitStart={handleLoaderExit}
        />

        <Navbar brandName={data.site.brand.name} />

        <main ref={mainRef}>
          <HeroSection hero={data.site.hero} entranceReady={heroReady} />

          <CrossingMarquees
            topItems={data.site.brand.marqueeTop}
            bottomText={data.site.brand.marqueeBottom}
          />

          <SignatureStory signatures={data.signatures} menu={data.menu} />

          <MenuSection
            items={data.menu}
            currency={data.site.brand.currencySymbol}
          />

          <AboutSection about={data.site.about} />

          <ReviewsSection reviews={data.reviews} />

          <InstagramWall
            sectionRef={igRef}
            hashtag={data.site.brand.hashtag}
            instagramUrl={data.site.footer.instagramUrl}
            posts={data.instagram}
          />

          <FindUsSection
            brandName={data.site.brand.name}
            findUs={data.site.findUs}
          />
        </main>

        <FooterSection footerRef={footerRef} site={data.site} />

        <CartToast />
        <MobileOrderBar currency={data.site.brand.currencySymbol} />
        <CartDrawer currency={data.site.brand.currencySymbol} />
      </CartProvider>
    </ThemeProvider>
  );
}

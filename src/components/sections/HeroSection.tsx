'use client';

import { useRef } from 'react';
import { useHeroParallax } from '@/animations/useHeroParallax';
import { RoundSticker } from '@/components/ui/RoundSticker';
import { useCart } from '@/lib/cart/CartContext';
import type { SiteConfig } from '@/lib/cms/types';

interface HeroSectionProps {
  hero: SiteConfig['hero'];
  entranceReady: boolean;
}

export function HeroSection({ hero, entranceReady }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { openDrawer } = useCart();

  useHeroParallax(heroRef, entranceReady);

  return (
    <section ref={heroRef} id="top" className="dh-hero">
      <div className="dh-container dh-hero__grid">
        <div className="dh-hero__copy">
          <span className="dh-pill-badge dh-hero__pill">{hero.pill}</span>

          <h1 className="dh-hero__h1">
            <span className="dh-hero__line">{hero.headlineLine1}</span>
            <span className="dh-hero__line">{hero.headlineLine2}</span>
            <span className="dh-hero__line">
              <span className="dh-hero__highlight">{hero.headlineHighlight}</span>
            </span>
          </h1>

          <p className="dh-lead dh-hero__sub">{hero.subCopy}</p>

          <div className="dh-hero__ctas">
            <button
              type="button"
              className="dh-btn dh-btn--primary"
              data-magnetic
              onClick={openDrawer}
            >
              {hero.primaryCta}
            </button>
            <a
              href="#signatures"
              className="dh-btn dh-btn--ghost"
              data-magnetic
            >
              {hero.secondaryCta}
            </a>
          </div>

          <div className="dh-hero__meta">
            {hero.metaItems.map((item, idx) => (
              <span key={item}>
                {idx > 0 ? '· ' : ''}
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="dh-hero__media">
          <div className="dh-hero__arch">
            <img
              src={hero.image}
              alt={hero.imageAlt}
              className="dh-hero__img"
              loading="eager"
            />
          </div>
          <RoundSticker text={hero.stickerText} className="dh-hero__sticker" />
        </div>
      </div>
    </section>
  );
}

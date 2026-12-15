'use client';

import { useRef } from 'react';
import { useAboutParallax } from '@/animations/useSectionReveals';
import { CameraIcon, CoffeeIcon, FlameIcon } from '@/components/ui/Icons';
import type { SiteConfig } from '@/lib/cms/types';

function PointIcon({ icon }: { icon: 'flame' | 'camera' | 'coffee' }) {
  if (icon === 'camera') return <CameraIcon />;
  if (icon === 'coffee') return <CoffeeIcon />;
  return <FlameIcon />;
}

export function AboutSection({ about }: { about: SiteConfig['about'] }) {
  const sectionRef = useRef<HTMLElement>(null);
  useAboutParallax(sectionRef);

  return (
    <section ref={sectionRef} id="about" className="dh-section">
      <div className="dh-container dh-about__grid">
        <div className="dh-about__media">
          <div className="dh-about__photo-wrap">
            <img
              src={about.mainImage}
              alt={about.mainImageAlt}
              className="dh-about__photo"
              loading="lazy"
            />
          </div>

          <figure className="dh-about__polaroid">
            <img
              src={about.polaroidImage}
              alt={about.polaroidImageAlt}
              className="dh-about__polaroid-img"
              loading="lazy"
            />
            <figcaption className="dh-about__polaroid-cap">
              {about.polaroidCaption}
            </figcaption>
          </figure>
        </div>

        <div className="dh-about__copy">
          <div className="dh-section-header" style={{ marginBottom: 24 }}>
            <span className="dh-eyebrow">{about.eyebrow}</span>
            <h2 className="dh-h2 dh-reveal-heading">{about.heading}</h2>
          </div>

          <p className="dh-lead">{about.story}</p>

          <div className="dh-about__points">
            {about.points.map((point) => (
              <div key={point.title} className="dh-about__point">
                <span className="dh-about__icon-tile">
                  <PointIcon icon={point.icon} />
                </span>
                <div>
                  <h3 className="dh-menu-card__name" style={{ fontSize: 20, marginBottom: 4 }}>
                    {point.title}
                  </h3>
                  <p style={{ color: 'var(--ink-2)', fontSize: 15 }}>
                    {point.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

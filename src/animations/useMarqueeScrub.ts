'use client';

import { useEffect, type RefObject } from 'react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from './registerGsap';

export function useMarqueeScrub(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!sectionRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dh-marquee--choc .dh-marquee__track',
        { x: 0 },
        {
          x: -420,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.dh-marquee--butter .dh-marquee__track',
        { x: -420 },
        {
          x: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef]);
}

'use client';

import { useEffect, type RefObject } from 'react';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from './registerGsap';

export function useHeroParallax(
  heroRef: RefObject<HTMLElement | null>,
  ready: boolean
) {
  useEffect(() => {
    if (!ready || !heroRef.current || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

      tl.fromTo(
        '.dh-hero__pill',
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9 },
        0.1
      )
        .fromTo(
          '.dh-hero__line',
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9, stagger: 0.08 },
          0.2
        )
        .fromTo(
          '.dh-hero__sub',
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          0.3
        )
        .fromTo(
          '.dh-hero__ctas',
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          0.45
        )
        .fromTo(
          '.dh-hero__meta',
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.9 },
          0.6
        )
        .fromTo(
          '.dh-hero__img',
          { scale: 1.18 },
          { scale: 1, duration: 1.6, ease: 'expo.out' },
          0.1
        );

      // Scroll-linked parallax (+0.12 heading, -0.08 photo, +0.25deg sticker)
      gsap.to('.dh-hero__copy', {
        y: 72,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.dh-hero__arch', {
        y: -48,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      gsap.to('.dh-hero__sticker', {
        rotation: 138,
        ease: 'none',
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroRef);

    return () => ctx.revert();
  }, [heroRef, ready]);
}

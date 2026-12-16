'use client';

import { useEffect, type RefObject } from 'react';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from './registerGsap';

export function useHeadingReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const headings = root.querySelectorAll<HTMLElement>('.dh-reveal-heading');
      headings.forEach((heading) => {
        gsap.fromTo(
          heading,
          { clipPath: 'inset(0 0 100% 0)', y: 40 },
          {
            clipPath: 'inset(0 0 0% 0)',
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: heading,
              start: 'top 92%',
              end: 'top 58%',
              scrub: true,
            },
          }
        );
      });
    }, containerRef);

    return () => ctx.revert();
  }, [containerRef]);
}

export function useMenuReveal(
  sectionRef: RefObject<HTMLElement | null>,
  dependencyKey: string
) {
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      const cards = root.querySelectorAll<HTMLElement>('.dh-menu-card');
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 60, scale: 0.96, opacity: 0.4 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top 95%',
              end: 'top 72%',
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef, dependencyKey]);
}

export function useAboutParallax(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.dh-about__photo',
        { y: -36 },
        {
          y: 36,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      gsap.fromTo(
        '.dh-about__copy',
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: root,
            start: 'top 75%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef]);
}

export function useInstagramAndFooterReveal(
  igRef: RefObject<HTMLElement | null>,
  footerRef: RefObject<HTMLElement | null>
) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const ctx = gsap.context(() => {
      if (igRef.current) {
        const tiles = igRef.current.querySelectorAll<HTMLElement>('.dh-ig-tile');
        tiles.forEach((tile) => {
          gsap.fromTo(
            tile,
            { y: 80, rotation: 3 },
            {
              y: 0,
              rotation: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: tile,
                start: 'top 96%',
                end: 'top 66%',
                scrub: true,
              },
            }
          );
        });
      }

      if (footerRef.current) {
        const wordmarkWrap = footerRef.current.querySelector<HTMLElement>(
          '.dh-footer__wordmark-wrap'
        );
        const letters = footerRef.current.querySelectorAll<HTMLElement>(
          '.dh-footer__letter'
        );
        if (letters.length) {
          gsap.fromTo(
            letters,
            { yPercent: 70, rotation: 10 },
            {
              yPercent: 0,
              rotation: 0,
              stagger: 0.03,
              ease: 'none',
              scrollTrigger: {
                trigger: wordmarkWrap || footerRef.current,
                start: 'top 95%',
                end: wordmarkWrap ? 'bottom 95%' : 'bottom bottom',
                scrub: true,
              },
            }
          );
        }
      }
    });

    const handleRefresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', handleRefresh);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(handleRefresh).catch(() => {});
    }

    return () => {
      window.removeEventListener('load', handleRefresh);
      ctx.revert();
    };
  }, [igRef, footerRef]);
}

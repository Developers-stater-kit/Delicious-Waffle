'use client';

import { useEffect, type RefObject } from 'react';
import {
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from './registerGsap';

const CARD_OFFSETS = [
  { xPercent: 163, y: 200, rotation: -16 },
  { xPercent: 54, y: 240, rotation: 11 },
  { xPercent: -54, y: 250, rotation: -12 },
  { xPercent: -163, y: 210, rotation: 18 },
];

export function useReviewsFanOut(sectionRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = sectionRef.current;
    if (!root || prefersReducedMotion()) return;
    ensureGsapRegistered();

    const isDesktop = window.innerWidth >= 1024;

    const ctx = gsap.context(() => {
      // Headline word-by-word rise
      gsap.fromTo(
        '.dh-reviews__word',
        { yPercent: 70, rotation: 7 },
        {
          yPercent: 0,
          rotation: 0,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 86%',
            end: 'top 42%',
            scrub: true,
          },
        }
      );

      // Berry scribble draw
      const scribblePath = root.querySelector<SVGPathElement>('.dh-reviews__scribble-path');
      if (scribblePath) {
        const len = scribblePath.getTotalLength();
        gsap.set(scribblePath, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(scribblePath, {
          strokeDashoffset: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 74%',
            end: 'top 40%',
            scrub: true,
          },
        });
      }

      // Outline text slide
      gsap.fromTo(
        '.dh-reviews__outline',
        { xPercent: 0 },
        {
          xPercent: -38,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );

      // Sticker scale & spin
      gsap.fromTo(
        '.dh-reviews__sticker',
        { scale: 0.3, rotation: -45 },
        {
          scale: 1,
          rotation: 95,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            start: 'top 85%',
            end: 'bottom 20%',
            scrub: true,
          },
        }
      );

      // Sprinkles drift upward at two speeds
      root.querySelectorAll<HTMLElement>('.dh-sprinkle').forEach((sprinkle, idx) => {
        gsap.fromTo(
          sprinkle,
          { y: 60, rotation: idx % 2 === 0 ? -30 : 30 },
          {
            y: idx % 2 === 0 ? -140 : -220,
            rotation: idx % 2 === 0 ? 45 : -60,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      if (isDesktop) {
        const cards = root.querySelectorAll<HTMLElement>('.dh-review-card');
        const floatTweens: gsap.core.Tween[] = [];

        cards.forEach((card, idx) => {
          const offset = CARD_OFFSETS[idx % CARD_OFFSETS.length];
          gsap.fromTo(
            card,
            {
              xPercent: offset.xPercent,
              y: offset.y,
              rotation: offset.rotation,
              scale: 0.86,
              opacity: 0,
            },
            {
              xPercent: 0,
              y: 0,
              rotation: idx === 0 ? -3 : idx === 1 ? 2 : idx === 2 ? -1.5 : 3,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.dh-reviews__track',
                start: 'top 92%',
                end: 'top 44%',
                scrub: true,
              },
            }
          );

          // Stars pop one by one
          const stars = card.querySelectorAll<HTMLElement>('.dh-review-star');
          gsap.fromTo(
            stars,
            { scale: 0, rotation: -120 },
            {
              scale: 1,
              rotation: 0,
              stagger: 0.08,
              duration: 0.45,
              ease: 'back.out(2)',
              scrollTrigger: {
                trigger: card,
                start: 'top 76%',
              },
            }
          );

          // Gentle float using yPercent (non-conflicting with y) and only active when visible
          floatTweens.push(
            gsap.to(card, {
              yPercent: -3.5,
              duration: 6,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: idx * 0.8,
              paused: true,
            })
          );
        });

        ScrollTrigger.create({
          trigger: root,
          start: 'top bottom',
          end: 'bottom top',
          onEnter: () => floatTweens.forEach((t) => t.play()),
          onEnterBack: () => floatTweens.forEach((t) => t.play()),
          onLeave: () => floatTweens.forEach((t) => t.pause()),
          onLeaveBack: () => floatTweens.forEach((t) => t.pause()),
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [sectionRef]);
}

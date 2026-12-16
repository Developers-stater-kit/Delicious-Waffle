'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { markIntroSeen, shouldSkipIntro } from '@/lib/navigation/introState';
import { ensureGsapRegistered, gsap, prefersReducedMotion } from './registerGsap';

export function useLoaderAnimation(
  loaderRef: RefObject<HTMLDivElement | null>,
  onExitStart: () => void,
  onComplete: () => void
) {
  const onExitRef = useRef(onExitStart);
  const onCompleteRef = useRef(onComplete);
  onExitRef.current = onExitStart;
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const el = loaderRef.current;
    if (!el || prefersReducedMotion() || shouldSkipIntro()) {
      onExitRef.current();
      onCompleteRef.current();
      return;
    }

    ensureGsapRegistered();
    const isMobile = window.innerWidth < 768;
    const scaleTime = isMobile ? 0.42 : 1;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => onCompleteRef.current(),
      });

      tl.fromTo(
        '.dh-loader__word',
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 0.8 * scaleTime,
          stagger: 0.12 * scaleTime,
          ease: 'expo.out',
        },
        0
      )
        .to(
          '.dh-loader__tagline',
          { opacity: 1, duration: 0.5 * scaleTime, ease: 'power3.out' },
          0.6 * scaleTime
        )
        .to(
          '.dh-loader__bar',
          { scaleX: 1, duration: 1.4 * scaleTime, ease: 'power2.inOut' },
          0.15 * scaleTime
        )
        .add(() => {
          markIntroSeen();
          onExitRef.current();
        }, 1.6 * scaleTime)
        .to(
          el,
          {
            yPercent: -100,
            duration: 0.7 * scaleTime,
            ease: 'power4.inOut',
          },
          1.6 * scaleTime
        );
    }, loaderRef);

    return () => ctx.revert();
  }, [loaderRef]);
}

'use client';

import { useEffect, type RefObject } from 'react';
import Lenis from 'lenis';
import {
  clamp,
  ensureGsapRegistered,
  gsap,
  prefersReducedMotion,
  ScrollTrigger,
} from './registerGsap';

export function useLenisScroll(progressBarRef?: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const updateProgress = (progress: number) => {
      const bar = progressBarRef?.current;
      if (bar) {
        bar.style.transform = `scaleX(${clamp(progress, 0, 1).toFixed(4)})`;
      }
    };

    if (prefersReducedMotion()) {
      const onNativeScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        updateProgress(max > 0 ? window.scrollY / max : 0);
      };
      onNativeScroll();
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    ensureGsapRegistered();

    const lenis = new Lenis({
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.15,
      anchors: true,
    });

    const onScroll = (instance: Lenis) => {
      ScrollTrigger.update();
      updateProgress(instance.progress);
    };
    const unsubscribeScroll = lenis.on('scroll', onScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unsubscribeScroll();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [progressBarRef]);
}

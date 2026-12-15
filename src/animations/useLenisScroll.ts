'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';
import { ensureGsapRegistered, prefersReducedMotion, ScrollTrigger } from './registerGsap';

export function useLenisScroll() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    ensureGsapRegistered();

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
    });

    const onScroll = () => ScrollTrigger.update();
    lenis.on('scroll', onScroll);

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);
}

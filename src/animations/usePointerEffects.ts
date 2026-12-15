'use client';

import { useEffect, type RefObject } from 'react';
import { prefersReducedMotion } from './registerGsap';

export function usePointerEffects(cursorRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!finePointer) return;

    const cursor = cursorRef.current;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (cursor) {
        const target = e.target as HTMLElement | null;
        const zone = target?.closest<HTMLElement>('[data-cursor-label]');
        const label = zone?.getAttribute('data-cursor-label') || '';
        if (label) {
          cursor.classList.add('is-labeled');
          if (cursor.textContent !== label) cursor.textContent = label;
        } else {
          cursor.classList.remove('is-labeled');
          if (cursor.textContent !== '') cursor.textContent = '';
        }
      }
    };

    const tick = () => {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      if (cursor) {
        cursor.style.transform = `translate3d(${curX}px, ${curY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    // Magnetic buttons
    const magnetics = Array.from(document.querySelectorAll<HTMLElement>('[data-magnetic]'));
    const cleanups: Array<() => void> = [];

    magnetics.forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.28;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.35;
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      };
      const onLeave = () => {
        btn.style.transform = '';
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanups.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    };
  }, [cursorRef]);
}

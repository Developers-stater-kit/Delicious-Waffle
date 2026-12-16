'use client';

import { useEffect, useState, type RefObject } from 'react';
import {
  clamp,
  ensureGsapRegistered,
  prefersReducedMotion,
  ScrollTrigger,
  smootherstep,
} from './registerGsap';

function computeStoryEasedProgress(rawProgress: number): number {
  const segIndex = Math.min(1, Math.floor(rawProgress));
  const localT = clamp(rawProgress - segIndex, 0, 1);
  const easedLocal = smootherstep(0.18, 0.82, localT);
  return segIndex + easedLocal;
}

export function useSignatureStory(
  sectionRef: RefObject<HTMLElement | null>,
  stageRef: RefObject<HTMLDivElement | null>,
  sceneCount: number
) {
  const [isPinnedMode, setIsPinnedMode] = useState(false);
  const [activeScene, setActiveScene] = useState(0);

  useEffect(() => {
    const checkEligible = () => {
      if (prefersReducedMotion()) {
        setIsPinnedMode(false);
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      setIsPinnedMode(w >= 900 && h >= 560);
    };

    checkEligible();
    window.addEventListener('resize', checkEligible);
    return () => window.removeEventListener('resize', checkEligible);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!isPinnedMode || !section || !stage || sceneCount < 2) return;

    ensureGsapRegistered();

    let targetP = 0;
    let currentP = 0;
    let rafId = 0;
    let lastTime = 0;
    let lastHudColor = '';
    const lastCopyHidden = new Array<boolean>(sceneCount).fill(false);

    const strawberryBg = stage.querySelector<HTMLElement>('.dh-story__bg-layer--strawberry');
    const biscoffBg = stage.querySelector<HTMLElement>('.dh-story__bg-layer--biscoff');
    const barFill = stage.querySelector<HTMLElement>('.dh-story__bar-fill');
    const hudEl = stage.querySelector<HTMLElement>('.dh-story__hud');
    const copyNodes = Array.from(stage.querySelectorAll<HTMLElement>('.dh-story__copy-item'));
    const visualNodes = Array.from(stage.querySelectorAll<HTMLElement>('.dh-story__visual-item'));
    const outlineNodes = Array.from(stage.querySelectorAll<HTMLElement>('.dh-story__outline'));

    const applySceneTransforms = (p: number) => {
      const easedP = computeStoryEasedProgress(p);
      const nearest = clamp(Math.round(easedP), 0, sceneCount - 1);
      setActiveScene((prev) => (prev === nearest ? prev : nearest));

      // Background circular clip reveals at 72% 52%
      if (strawberryBg) {
        const r2 = clamp((easedP - 0.3) / 0.7, 0, 1) * 140;
        strawberryBg.style.clipPath = `circle(${r2.toFixed(2)}% at 72% 52%)`;
      }
      if (biscoffBg) {
        const r3 = clamp((easedP - 1.3) / 0.7, 0, 1) * 140;
        biscoffBg.style.clipPath = `circle(${r3.toFixed(2)}% at 72% 52%)`;
      }

      if (barFill) {
        const ratio = clamp(easedP / Math.max(1, sceneCount - 1), 0, 1);
        barFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (hudEl) {
        const nextColor =
          easedP < 0.65 ? '#FFF1DC' : easedP < 1.65 ? '#3D0F1C' : '#2A1408';
        if (nextColor !== lastHudColor) {
          lastHudColor = nextColor;
          hudEl.style.color = nextColor;
        }
      }

      for (let i = 0; i < sceneCount; i++) {
        const d = easedP - i;
        const absD = Math.abs(d);

        const visual = visualNodes[i];
        if (visual) {
          const tx = d * 18;
          const ty = d * -78;
          const rot = d * -140;
          const sc = clamp(1 - absD * 0.45, 0.35, 1);
          const op = clamp(1 - absD * 1.4, 0, 1);
          visual.style.transform = `translate3d(${tx}%, ${ty}%, 0) rotate(${rot}deg) scale(${sc})`;
          visual.style.opacity = String(op);
          visual.style.pointerEvents = absD < 0.45 ? 'auto' : 'none';
        }

        const copy = copyNodes[i];
        if (copy) {
          const op = clamp(1 - absD * 2.6, 0, 1);
          const ty = d * -110;
          const isHidden = absD >= 0.35;
          const titleEl = copy.querySelector<HTMLElement>('.dh-story__title');
          copy.style.transform = `translate3d(0, ${ty}px, 0)`;
          copy.style.opacity = String(op);
          if (isHidden !== lastCopyHidden[i]) {
            lastCopyHidden[i] = isHidden;
            copy.style.pointerEvents = isHidden ? 'none' : 'auto';
            copy.setAttribute('aria-hidden', isHidden ? 'true' : 'false');
          }
          if (titleEl) {
            titleEl.style.transform = `skewY(${d * -4}deg)`;
          }
        }

        const outline = outlineNodes[i];
        if (outline) {
          const op = clamp(1 - absD * 1.8, 0, 1) * 0.18;
          outline.style.transform = `translate3d(${-50 - d * 45}%, -50%, 0)`;
          outline.style.opacity = String(op);
        }
      }
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const alpha = 1 - Math.exp(-16 * dt);
      const diff = targetP - currentP;

      if (Math.abs(diff) <= 0.0004) {
        currentP = targetP;
        applySceneTransforms(currentP);
        rafId = 0;
        lastTime = 0;
        return;
      }

      currentP += diff * alpha;
      applySceneTransforms(currentP);
      rafId = window.requestAnimationFrame(tick);
    };

    const scheduleTick = () => {
      if (!rafId) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    applySceneTransforms(0);

    const st = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: '+=2500',
      pin: stage,
      scrub: true,
      onUpdate: (self) => {
        targetP = self.progress * (sceneCount - 1);
        scheduleTick();
      },
    });

    ScrollTrigger.refresh();

    return () => {
      st.kill();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (section.isConnected) ScrollTrigger.refresh();
    };
  }, [isPinnedMode, sceneCount, sectionRef, stageRef]);

  return { isPinnedMode, activeScene };
}

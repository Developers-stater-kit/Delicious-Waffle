'use client';

import { useEffect, useState } from 'react';

const SECTION_IDS = ['signatures', 'menu', 'about', 'reviews', 'find-us'];

export function useNavbarScroll() {
  const [isPill, setIsPill] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const updateNav = () => {
      const y = window.scrollY;
      setIsPill(y > 40);

      if (y > 700 && y > lastY + 4) {
        setIsHidden(true);
      } else if (y < lastY - 2 || y <= 700) {
        setIsHidden(false);
      }
      lastY = y;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateNav);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateNav();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: 0.01 }
    );

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, []);

  return { isPill, isHidden, activeId };
}

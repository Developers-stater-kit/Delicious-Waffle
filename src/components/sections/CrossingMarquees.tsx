'use client';

import { useRef } from 'react';
import { useMarqueeScrub } from '@/animations/useMarqueeScrub';

interface CrossingMarqueesProps {
  topItems: string[];
  bottomText: string;
}

export function CrossingMarquees({ topItems, bottomText }: CrossingMarqueesProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  useMarqueeScrub(sectionRef);

  const repeatedTop = [...topItems, ...topItems, ...topItems, ...topItems];
  const repeatedBottom = Array.from({ length: 6 }, () => bottomText);

  return (
    <div ref={sectionRef} className="dh-marquees" aria-hidden="true">
      <div className="dh-marquee dh-marquee--choc">
        <div className="dh-marquee__track">
          {repeatedTop.map((item, i) => (
            <span key={`${item}-${i}`}>
              {item} ✦
            </span>
          ))}
        </div>
      </div>

      <div className="dh-marquee dh-marquee--butter">
        <div className="dh-marquee__track">
          {repeatedBottom.map((line, i) => (
            <span key={i}>{line} ✦</span>
          ))}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { useLoaderAnimation } from '@/animations/useLoaderAnimation';
import { markIntroSeen, shouldSkipIntro } from '@/lib/navigation/introState';

interface LoaderProps {
  brandName: string;
  tagline: string;
  onExitStart: () => void;
}

export function Loader({ brandName, tagline, onExitStart }: LoaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const [removed, setRemoved] = useState(false);

  useLayoutEffect(() => {
    if (shouldSkipIntro()) {
      onExitStart();
      setRemoved(true);
    }
  }, [onExitStart]);

  const handleComplete = useCallback(() => {
    markIntroSeen();
    setRemoved(true);
  }, []);
  useLoaderAnimation(loaderRef, onExitStart, handleComplete);

  if (removed) return null;

  const firstPart = brandName.replace(/house$/i, '') || 'Delicious';
  const hasHouse = /house$/i.test(brandName);

  return (
    <div ref={loaderRef} className="dh-loader" aria-hidden="true">
      <div className="dh-loader__words">
        <span className="dh-loader__mask">
          <span className="dh-loader__word">{firstPart}</span>
        </span>
        {hasHouse && (
          <span className="dh-loader__mask">
            <span className="dh-loader__word dh-loader__word--butter">House</span>
          </span>
        )}
        <span className="dh-loader__mask">
          <span className="dh-loader__word">Café</span>
        </span>
      </div>
      <p className="dh-loader__tagline">{tagline}</p>
      <div className="dh-loader__bar-track">
        <div className="dh-loader__bar" />
      </div>
    </div>
  );
}

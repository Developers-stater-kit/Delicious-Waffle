'use client';

import { useRef } from 'react';
import { useSignatureStory } from '@/animations/useSignatureStory';
import { useCart } from '@/lib/cart/CartContext';
import type { MenuItem, SignatureWaffle } from '@/lib/cms/types';

interface SignatureStoryProps {
  signatures: SignatureWaffle[];
  menu: MenuItem[];
}

export function SignatureStory({ signatures, menu }: SignatureStoryProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const { addItem, openDrawer } = useCart();

  const { isPinnedMode, activeScene } = useSignatureStory(
    sectionRef,
    stageRef,
    signatures.length
  );

  const handleOrderSignature = (sig: SignatureWaffle) => {
    const match = menu.find((item) => item.id === sig.menuItemId);
    if (match) {
      addItem(match);
      openDrawer();
      return;
    }
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
  };

  const titleClassMap = {
    chocolate: 'dh-story__title dh-story__title--chocolate',
    strawberry: 'dh-story__title dh-story__title--strawberry',
    biscoff: 'dh-story__title dh-story__title--biscoff',
  } as const;

  if (!isPinnedMode) {
    return (
      <section ref={sectionRef} id="signatures" className="dh-story-stack">
        {signatures.map((sig) => (
          <article
            key={sig.id}
            className={`dh-story-card dh-story-card--${sig.theme}`}
            data-cursor-label="Yum"
          >
            <div className="dh-container">
              <img
                src={sig.image}
                alt={sig.imageAlt}
                className="dh-story-card__img"
                loading="lazy"
              />
              <p className="dh-eyebrow" style={{ color: 'inherit', opacity: 0.78 }}>
                {sig.indexLabel}
              </p>
              <h2 className={titleClassMap[sig.theme]}>{sig.title}</h2>
              <p className="dh-lead dh-story__desc" style={{ color: 'inherit' }}>
                {sig.description}
              </p>
              <div className="dh-story__pills">
                {sig.ingredients.map((ing) => (
                  <span key={ing} className="dh-story__pill">
                    {ing}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="dh-btn dh-btn--primary"
                onClick={() => handleOrderSignature(sig)}
              >
                {sig.ctaLabel}
              </button>
            </div>
          </article>
        ))}
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="signatures" className="dh-story dh-story--pinned">
      <div ref={stageRef} className="dh-story__stage">
        <div className="dh-story__bg-layer dh-story__bg-layer--chocolate" />
        <div className="dh-story__bg-layer dh-story__bg-layer--strawberry" />
        <div className="dh-story__bg-layer dh-story__bg-layer--biscoff" />

        {signatures.map((sig) => (
          <div
            key={`${sig.id}-outline`}
            className="dh-story__outline"
            style={{
              color:
                sig.theme === 'chocolate'
                  ? '#FFF1DC'
                  : sig.theme === 'strawberry'
                    ? '#3D0F1C'
                    : '#2A1408',
            }}
            aria-hidden="true"
          >
            {sig.outlineWord}
          </div>
        ))}

        <div className="dh-container dh-story__grid">
          <div className="dh-story__copy-stack">
            {signatures.map((sig, idx) => (
              <div
                key={sig.id}
                className="dh-story__copy-item"
                style={{
                  color:
                    sig.theme === 'chocolate'
                      ? '#FFF1DC'
                      : sig.theme === 'strawberry'
                        ? '#3D0F1C'
                        : '#2A1408',
                }}
                aria-hidden={activeScene !== idx}
              >
                <p className="dh-eyebrow" style={{ color: 'inherit', opacity: 0.8 }}>
                  {sig.indexLabel}
                </p>
                <h2 className={titleClassMap[sig.theme]}>{sig.title}</h2>
                <p className="dh-lead dh-story__desc" style={{ color: 'inherit' }}>
                  {sig.description}
                </p>
                <div className="dh-story__pills">
                  {sig.ingredients.map((ing) => (
                    <span key={ing} className="dh-story__pill">
                      {ing}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  className="dh-btn dh-btn--primary"
                  tabIndex={activeScene === idx ? 0 : -1}
                  onClick={() => handleOrderSignature(sig)}
                >
                  {sig.ctaLabel}
                </button>
              </div>
            ))}
          </div>

          <div className="dh-story__visual-stack" data-cursor-label="Yum">
            {signatures.map((sig) => (
              <div key={`${sig.id}-vis`} className="dh-story__visual-item">
                <div className="dh-story__img-frame">
                  <img
                    src={sig.image}
                    alt={sig.imageAlt}
                    className="dh-story__img"
                    decoding="async"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dh-story__hud">
          <div className="dh-container dh-story__hud-inner">
            <span className="dh-eyebrow" style={{ color: 'inherit' }}>
              0{activeScene + 1} — 0{signatures.length}
            </span>
            <div className="dh-story__bar-wrap" aria-hidden="true">
              <div className="dh-story__bar-fill" />
            </div>
            <div className="dh-story__hud-names">
              {signatures.map((sig, idx) => (
                <span
                  key={sig.id}
                  style={{ opacity: activeScene === idx ? 1 : 0.45 }}
                >
                  {sig.shortName}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

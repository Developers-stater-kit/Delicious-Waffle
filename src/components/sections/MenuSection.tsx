'use client';

import { useMemo, useRef, useState } from 'react';
import { useMenuReveal } from '@/animations/useSectionReveals';
import { useCart } from '@/lib/cart/CartContext';
import type { MenuCategory, MenuItem } from '@/lib/cms/types';

const CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Classic',
  'Fruity',
  'Loaded',
  'Drinks',
];

interface MenuSectionProps {
  items: MenuItem[];
  currency: string;
}

export function MenuSection({ items, currency }: MenuSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const visibleItems = useMemo(() => {
    const available = items.filter((item) => item.available);
    if (selectedCategory === 'All') return available;
    return available.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  const { addItem, lastAddedId } = useCart();

  useMenuReveal(sectionRef, selectedCategory);

  return (
    <section ref={sectionRef} id="menu" className="dh-section dh-menu">
      <div className="dh-container">
        <div className="dh-menu__top">
          <div className="dh-section-header" style={{ marginBottom: 0 }}>
            <span className="dh-eyebrow">The Menu</span>
            <h2 className="dh-h2 dh-reveal-heading">Hot off the iron.</h2>
          </div>

          <div className="dh-menu__filters" role="group" aria-label="Menu categories">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className="dh-chip"
                aria-pressed={selectedCategory === category}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="dh-menu__grid">
          {visibleItems.map((item) => (
            <article
              key={item.id}
              className="dh-menu-card"
              data-cursor-label="Add +"
            >
              <div className="dh-menu-card__media">
                <img
                  src={item.image}
                  alt={item.imageAlt}
                  className="dh-menu-card__img"
                  loading="lazy"
                />
                <span className="dh-pill-badge dh-menu-card__cat">
                  {item.category}
                </span>
              </div>

              <div className="dh-menu-card__body">
                <div className="dh-menu-card__row">
                  <h3 className="dh-menu-card__name">{item.name}</h3>
                  <span className="dh-menu-card__price">
                    {currency}
                    {item.price}
                  </span>
                </div>

                <p className="dh-menu-card__desc">{item.description}</p>

                <button
                  type="button"
                  className="dh-btn dh-btn--primary dh-btn--sm dh-menu-card__add"
                  onClick={() => addItem(item)}
                >
                  {lastAddedId === item.id ? 'Added' : '+ Add'}
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

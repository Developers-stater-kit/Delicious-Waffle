'use client';

import { useEffect, useState } from 'react';
import { useNavbarScroll } from '@/animations/useNavbarScroll';
import { useCart } from '@/lib/cart/CartContext';
import { useTheme } from '@/lib/theme/ThemeContext';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { MoonIcon, SunIcon } from '@/components/ui/Icons';

const NAV_ITEMS = [
  { id: 'signatures', label: 'Signatures' },
  { id: 'menu', label: 'Menu' },
  { id: 'about', label: 'The café' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'find-us', label: 'Find us' },
];

export function Navbar({ brandName }: { brandName: string }) {
  const { isPill, isHidden, activeId } = useNavbarScroll();
  const { theme, toggleTheme } = useTheme();
  const { totalCount, openDrawer } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const navClasses = [
    'dh-nav',
    isPill ? 'is-pill' : '',
    isHidden && !menuOpen ? 'is-hidden' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className="dh-nav-wrap">
        <nav className={navClasses} aria-label="Primary navigation">
          <BrandLogo name={brandName} />

          <ul className="dh-nav__links">
            {NAV_ITEMS.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className={`dh-nav__link ${activeId === item.id ? 'is-active' : ''}`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="dh-nav__actions">
            <button
              type="button"
              className="dh-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>

            <button
              type="button"
              className="dh-btn dh-btn--primary dh-btn--sm dh-nav__order-desktop"
              data-magnetic
              onClick={openDrawer}
            >
              <span>Order now</span>
              <span className="dh-cart-badge" aria-label={`${totalCount} items in tray`}>
                {totalCount}
              </span>
            </button>

            <button
              type="button"
              className="dh-burger"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-overlay"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span className="dh-burger__bar" />
              <span className="dh-burger__bar" />
              <span className="dh-burger__bar" />
            </button>
          </div>
        </nav>
      </header>

      <div
        id="mobile-nav-overlay"
        data-lenis-prevent
        className={`dh-mobile-overlay ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <ul className="dh-mobile-overlay__links">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="dh-mobile-overlay__link"
                tabIndex={menuOpen ? 0 : -1}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className="dh-btn dh-btn--primary"
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => {
            setMenuOpen(false);
            openDrawer();
          }}
        >
          Order now ({totalCount})
        </button>
      </div>
    </>
  );
}

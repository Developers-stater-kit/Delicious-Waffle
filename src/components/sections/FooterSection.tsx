'use client';

import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import Link from 'next/link';
import type { SiteConfig } from '@/lib/cms/types';

interface FooterSectionProps {
  footerRef: RefObject<HTMLElement | null>;
  site: SiteConfig;
}

export function FooterSection({ footerRef, site }: FooterSectionProps) {
  const [message, setMessage] = useState('');
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const [wordmarkScale, setWordmarkScale] = useState(1);

  useEffect(() => {
    const wrap = wordmarkWrapRef.current;
    const wordmark = wordmarkRef.current;
    if (!wrap || !wordmark) return;

    const fitWordmark = () => {
      const available = wrap.clientWidth;
      const needed = wordmark.scrollWidth;
      if (available > 0 && needed > available) {
        setWordmarkScale(available / needed);
      } else {
        setWordmarkScale(1);
      }
    };

    fitWordmark();
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(fitWordmark).catch(() => {});
    }

    const observer = new ResizeObserver(fitWordmark);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [site.brand.name]);

  const digitsOnly = site.footer.whatsappNumber.replace(/[^\d]/g, '');
  const buildWhatsappHref = (text: string) => {
    const body = encodeURIComponent(text.trim() || site.footer.whatsappDefaultMessage);
    return digitsOnly ? `https://wa.me/${digitsOnly}?text=${body}` : '#find-us';
  };

  const handleWhatsAppSubmit = (e: FormEvent) => {
    e.preventDefault();
    const url = buildWhatsappHref(message);
    window.open(url, '_blank', 'noopener,noreferrer');
    setMessage('');
  };

  const wordmarkChars = Array.from(site.brand.name);

  return (
    <footer ref={footerRef} className="dh-footer">
      <div className="dh-container">
        <div className="dh-footer__cols">
          <div>
            <p className="dh-eyebrow" style={{ color: '#D9BFA3', marginBottom: 8 }}>
              {site.footer.whatsappEyebrow}
            </p>
            <label htmlFor="dh-whatsapp-msg" style={{ fontSize: 18, fontWeight: 600 }}>
              {site.footer.whatsappLabel}
            </label>

            <div className="dh-footer__wa-box">
              <a
                href={buildWhatsappHref('')}
                target="_blank"
                rel="noopener noreferrer"
                className="dh-footer__wa-number"
              >
                WhatsApp: {site.footer.whatsappNumber} ↗
              </a>

              <form onSubmit={handleWhatsAppSubmit} className="dh-footer__form">
                <input
                  id="dh-whatsapp-msg"
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write a quick message..."
                  className="dh-footer__input"
                />
                <button type="submit" className="dh-btn dh-btn--primary">
                  Chat on WhatsApp
                </button>
              </form>
            </div>
          </div>

          <div>
            <p className="dh-eyebrow" style={{ color: '#D9BFA3' }}>
              Follow
            </p>
            <ul className="dh-footer__list">
              <li>
                <a
                  href={site.footer.instagramUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Instagram ({site.brand.handle})
                </a>
              </li>
              <li>
                <a
                  href={site.footer.tiktokUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  TikTok
                </a>
              </li>
              <li>
                <a href="#instagram">Tag {site.brand.hashtag}</a>
              </li>
            </ul>
          </div>

          <div>
            <p className="dh-eyebrow" style={{ color: '#D9BFA3' }}>
              Visit
            </p>
            <ul className="dh-footer__list">
              <li>
                <a href="#signatures">Signatures</a>
              </li>
              <li>
                <a href="#menu">Full Menu</a>
              </li>
              <li>
                <a href="#find-us">Find us</a>
              </li>
            </ul>
          </div>
        </div>

        <div ref={wordmarkWrapRef} className="dh-footer__wordmark-wrap">
          <div
            ref={wordmarkRef}
            className="dh-footer__wordmark"
            aria-label={site.brand.name}
            style={
              wordmarkScale < 1
                ? {
                    transform: `scale(${wordmarkScale.toFixed(4)})`,
                    transformOrigin: 'left center',
                  }
                : undefined
            }
          >
            {wordmarkChars.map((ch, idx) => (
              <span
                key={`${ch}-${idx}`}
                className="dh-footer__letter"
                style={{ display: 'inline-block' }}
              >
                {ch}
              </span>
            ))}
          </div>
        </div>

        <div className="dh-footer__base">
          <span>
            © {site.footer.copyrightYear} {site.brand.name}. {site.brand.tagline}.
          </span>

          <div className="dh-footer__policies">
            <Link href="/policies/food-safety" className="dh-footer__policy-link">
              Food &amp; Allergen Policy
            </Link>
            <Link href="/policies/terms" className="dh-footer__policy-link">
              Terms &amp; Conditions
            </Link>
          </div>

          <a href="#top" className="dh-btn dh-btn--ghost dh-btn--sm">
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

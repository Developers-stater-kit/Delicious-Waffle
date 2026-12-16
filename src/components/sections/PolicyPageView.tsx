'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import {
  canGoBackToStorefront,
  markIntroSeen,
} from '@/lib/navigation/introState';

interface PolicyPageViewProps {
  brandName: string;
  eyebrow: string;
  title: string;
  body: string;
  whatsappNumber: string;
  email: string;
}

export function PolicyPageView({
  brandName,
  eyebrow,
  title,
  body,
  whatsappNumber,
  email,
}: PolicyPageViewProps) {
  const router = useRouter();
  const digits = whatsappNumber.replace(/[^\d]/g, '');

  const handleBackClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    markIntroSeen();
    if (canGoBackToStorefront()) {
      e.preventDefault();
      router.back();
    }
  };

  return (
    <main className="dh-section" style={{ minHeight: '100vh', paddingTop: 48 }}>
      <div className="dh-container" style={{ maxWidth: 820 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 16,
            marginBottom: 48,
          }}
        >
          <BrandLogo name={brandName} href="/" />
          <Link
            href="/"
            className="dh-btn dh-btn--ghost dh-btn--sm"
            onClick={handleBackClick}
          >
            ← Back to café
          </Link>
        </div>

        <span className="dh-eyebrow" style={{ display: 'block', marginBottom: 12 }}>
          {eyebrow}
        </span>
        <h1 className="dh-h2" style={{ marginBottom: 32 }}>
          {title}
        </h1>

        <div
          style={{
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--r-panel)',
            padding: 'clamp(20px, 4vw, 40px)',
            display: 'grid',
            gap: 20,
          }}
        >
          {body.split('\n').map((para, idx) => (
            <p key={idx} className="dh-lead" style={{ color: 'var(--ink)' }}>
              {para}
            </p>
          ))}

          <div
            style={{
              paddingTop: 20,
              borderTop: '1px solid var(--line)',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 16,
              fontSize: 15,
              color: 'var(--ink-2)',
            }}
          >
            {digits && (
              <a
                href={`https://wa.me/${digits}`}
                target="_blank"
                rel="noopener noreferrer"
                className="dh-btn dh-btn--primary dh-btn--sm"
              >
                WhatsApp: {whatsappNumber}
              </a>
            )}
            <a href={`mailto:${email}`} className="dh-btn dh-btn--ghost dh-btn--sm">
              {email}
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

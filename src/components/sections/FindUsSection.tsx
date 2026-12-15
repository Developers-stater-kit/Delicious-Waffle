import { ArrowUpRightIcon, MapPinIcon } from '@/components/ui/Icons';
import type { SiteConfig } from '@/lib/cms/types';

interface FindUsSectionProps {
  brandName: string;
  findUs: SiteConfig['findUs'];
}

export function FindUsSection({ brandName, findUs }: FindUsSectionProps) {
  return (
    <section id="find-us" className="dh-section" style={{ paddingTop: 40 }}>
      <div className="dh-container">
        <div className="dh-section-header">
          <span className="dh-eyebrow">{findUs.eyebrow}</span>
          <h2 className="dh-h2 dh-reveal-heading">{findUs.heading}</h2>
        </div>

        <div className="dh-find__grid">
          <div className="dh-find__panel">
            <div>
              <p className="dh-eyebrow" style={{ marginBottom: 8 }}>
                Address
              </p>
              <p style={{ fontWeight: 700, fontSize: 18 }}>{findUs.addressLine1}</p>
              <p style={{ color: 'var(--ink-2)' }}>{findUs.addressLine2}</p>
            </div>

            <div>
              <p className="dh-eyebrow" style={{ marginBottom: 8 }}>
                Hours
              </p>
              <table className="dh-find__hours">
                <tbody>
                  {findUs.hours.map((row) => (
                    <tr key={row.days}>
                      <td>{row.days}</td>
                      <td>{row.time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: 'grid', gap: 6 }}>
              <p className="dh-eyebrow">Contact</p>
              <a href={`tel:${findUs.phone.replace(/[^+\d]/g, '')}`} style={{ fontWeight: 600 }}>
                {findUs.phone}
              </a>
              <a href={`mailto:${findUs.email}`} style={{ color: 'var(--ink-2)' }}>
                {findUs.email}
              </a>
            </div>

            <a
              href={findUs.googleMapsUrl || '#'}
              target="_blank"
              rel="noopener noreferrer"
              className="dh-btn dh-btn--primary"
              data-magnetic
              style={{ alignSelf: 'flex-start', marginTop: 'auto' }}
            >
              <span>Get directions</span>
              <ArrowUpRightIcon width={18} height={18} />
            </a>
          </div>

          <div className="dh-find__map" data-cursor-label="Go →">
            {findUs.googleMapsEmbedUrl ? (
              <iframe
                title={`${brandName} map`}
                src={findUs.googleMapsEmbedUrl}
                className="dh-find__iframe"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="dh-drawn-map">
                <svg
                  viewBox="0 0 800 520"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.32 }}
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="M0 120 H800 M0 260 H800 M0 400 H800" stroke="currentColor" strokeWidth="2" />
                  <path d="M160 0 V520 M380 0 V520 M620 0 V520" stroke="currentColor" strokeWidth="2" />
                  <path d="M80 480 L720 60" stroke="currentColor" strokeWidth="4" strokeDasharray="10 10" />
                  <rect x="210" y="150" width="140" height="84" rx="14" stroke="currentColor" strokeWidth="2" />
                  <rect x="420" y="290" width="170" height="90" rx="14" stroke="currentColor" strokeWidth="2" />
                </svg>

                <a
                  href={findUs.googleMapsUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dh-drawn-map__pin"
                >
                  <span className="dh-drawn-map__dot">
                    <MapPinIcon width={24} height={24} />
                  </span>
                  <span className="dh-drawn-map__label">{brandName} Waffle Bar</span>
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

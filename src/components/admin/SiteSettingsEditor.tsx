'use client';

import { useState, type FormEvent } from 'react';
import type { SiteConfig } from '@/lib/cms/types';
import { MediaField, type MediaAsset } from './MediaField';

interface SiteSettingsEditorProps {
  site: SiteConfig;
  library: MediaAsset[];
  onChange: (site: SiteConfig) => void;
  onUploaded: (asset: MediaAsset) => void;
  notify: (msg: string) => void;
}

export function SiteSettingsEditor({
  site,
  library,
  onChange,
  onUploaded,
  notify,
}: SiteSettingsEditorProps) {
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/content/site', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(site),
      });
      if (res.ok) {
        notify('Site settings, WhatsApp & policies saved');
      } else {
        notify('Please check required site fields');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Brand & Hero
        </h3>
        <div className="dh-admin__grid-2">
          <label className="dh-admin__field">
            <span className="dh-admin__label">Brand name (Logo + Wordmark)</span>
            <input
              className="dh-admin__input"
              value={site.brand.name}
              onChange={(e) =>
                onChange({ ...site, brand: { ...site.brand, name: e.target.value } })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Currency symbol</span>
            <input
              className="dh-admin__input"
              value={site.brand.currencySymbol}
              onChange={(e) =>
                onChange({
                  ...site,
                  brand: { ...site.brand, currencySymbol: e.target.value },
                })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Instagram handle</span>
            <input
              className="dh-admin__input"
              value={site.brand.handle}
              onChange={(e) =>
                onChange({ ...site, brand: { ...site.brand, handle: e.target.value } })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Instagram wall heading</span>
            <input
              className="dh-admin__input"
              value={site.brand.hashtag}
              onChange={(e) =>
                onChange({ ...site, brand: { ...site.brand, hashtag: e.target.value } })
              }
            />
          </label>
        </div>

        <label className="dh-admin__field">
          <span className="dh-admin__label">Hero sub-copy</span>
          <textarea
            className="dh-admin__textarea"
            value={site.hero.subCopy}
            onChange={(e) =>
              onChange({ ...site, hero: { ...site.hero, subCopy: e.target.value } })
            }
          />
        </label>

        <MediaField
          label="Hero arch photo"
          value={site.hero.image}
          folder="hero"
          library={library}
          onChange={(url) =>
            onChange({ ...site, hero: { ...site.hero, image: url } })
          }
          onUploaded={onUploaded}
        />
      </div>

      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          About / Café Photography
        </h3>
        <label className="dh-admin__field">
          <span className="dh-admin__label">About heading</span>
          <input
            className="dh-admin__input"
            value={site.about.heading}
            onChange={(e) =>
              onChange({ ...site, about: { ...site.about, heading: e.target.value } })
            }
          />
        </label>
        <label className="dh-admin__field">
          <span className="dh-admin__label">Story paragraph</span>
          <textarea
            className="dh-admin__textarea"
            value={site.about.story}
            onChange={(e) =>
              onChange({ ...site, about: { ...site.about, story: e.target.value } })
            }
          />
        </label>
        <MediaField
          label="Café interior photo (4:5)"
          value={site.about.mainImage}
          folder="about"
          library={library}
          onChange={(url) =>
            onChange({ ...site, about: { ...site.about, mainImage: url } })
          }
          onUploaded={onUploaded}
        />
        <MediaField
          label="Polaroid photo"
          value={site.about.polaroidImage}
          folder="about"
          library={library}
          onChange={(url) =>
            onChange({ ...site, about: { ...site.about, polaroidImage: url } })
          }
          onUploaded={onUploaded}
        />
      </div>

      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Find Us, WhatsApp & Contact
        </h3>
        <div className="dh-admin__grid-2">
          <label className="dh-admin__field">
            <span className="dh-admin__label">Address line 1</span>
            <input
              className="dh-admin__input"
              value={site.findUs.addressLine1}
              onChange={(e) =>
                onChange({
                  ...site,
                  findUs: { ...site.findUs, addressLine1: e.target.value },
                })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Address line 2</span>
            <input
              className="dh-admin__input"
              value={site.findUs.addressLine2}
              onChange={(e) =>
                onChange({
                  ...site,
                  findUs: { ...site.findUs, addressLine2: e.target.value },
                })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Phone</span>
            <input
              className="dh-admin__input"
              value={site.findUs.phone}
              onChange={(e) =>
                onChange({ ...site, findUs: { ...site.findUs, phone: e.target.value } })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Email</span>
            <input
              type="email"
              className="dh-admin__input"
              value={site.findUs.email}
              onChange={(e) =>
                onChange({ ...site, findUs: { ...site.findUs, email: e.target.value } })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Footer WhatsApp Number (with country code)</span>
            <input
              className="dh-admin__input"
              value={site.footer.whatsappNumber}
              onChange={(e) =>
                onChange({
                  ...site,
                  footer: { ...site.footer, whatsappNumber: e.target.value },
                })
              }
              placeholder="+91 98765 43210"
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">WhatsApp Prompt Label</span>
            <input
              className="dh-admin__input"
              value={site.footer.whatsappLabel}
              onChange={(e) =>
                onChange({
                  ...site,
                  footer: { ...site.footer, whatsappLabel: e.target.value },
                })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Google Maps Link</span>
            <input
              className="dh-admin__input"
              value={site.findUs.googleMapsUrl}
              onChange={(e) =>
                onChange({
                  ...site,
                  findUs: { ...site.findUs, googleMapsUrl: e.target.value },
                })
              }
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Google Maps Embed URL (optional)</span>
            <input
              className="dh-admin__input"
              value={site.findUs.googleMapsEmbedUrl}
              onChange={(e) =>
                onChange({
                  ...site,
                  findUs: { ...site.findUs, googleMapsEmbedUrl: e.target.value },
                })
              }
              placeholder="https://www.google.com/maps/embed?..."
            />
          </label>
        </div>
      </div>

      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Policies (Food & Terms)
        </h3>
        <label className="dh-admin__field">
          <span className="dh-admin__label">Food & Allergen Policy Title</span>
          <input
            className="dh-admin__input"
            value={site.policies.foodSafetyTitle}
            onChange={(e) =>
              onChange({
                ...site,
                policies: { ...site.policies, foodSafetyTitle: e.target.value },
              })
            }
          />
        </label>
        <label className="dh-admin__field">
          <span className="dh-admin__label">Food & Allergen Policy Details</span>
          <textarea
            className="dh-admin__textarea"
            value={site.policies.foodSafetyBody}
            onChange={(e) =>
              onChange({
                ...site,
                policies: { ...site.policies, foodSafetyBody: e.target.value },
              })
            }
          />
        </label>
        <label className="dh-admin__field">
          <span className="dh-admin__label">Terms & Conditions Title</span>
          <input
            className="dh-admin__input"
            value={site.policies.termsTitle}
            onChange={(e) =>
              onChange({
                ...site,
                policies: { ...site.policies, termsTitle: e.target.value },
              })
            }
          />
        </label>
        <label className="dh-admin__field">
          <span className="dh-admin__label">Terms & Conditions Details</span>
          <textarea
            className="dh-admin__textarea"
            value={site.policies.termsBody}
            onChange={(e) =>
              onChange({
                ...site,
                policies: { ...site.policies, termsBody: e.target.value },
              })
            }
          />
        </label>
      </div>

      <button type="submit" disabled={saving} className="dh-btn dh-btn--primary">
        {saving ? 'Saving...' : 'Save site settings'}
      </button>
    </form>
  );
}

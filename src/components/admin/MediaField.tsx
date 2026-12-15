'use client';

import { useState, type ChangeEvent } from 'react';

export interface MediaAsset {
  url: string;
  folder: string;
  name: string;
}

interface MediaFieldProps {
  label: string;
  value: string;
  folder: 'hero' | 'signatures' | 'menu' | 'about' | 'instagram';
  library: MediaAsset[];
  onChange: (newUrl: string) => void;
  onUploaded: (asset: MediaAsset) => void;
}

export function MediaField({
  label,
  value,
  folder,
  library,
  onChange,
  onUploaded,
}: MediaFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', folder);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const json = (await res.json()) as MediaAsset & { error?: string };
      if (!res.ok) {
        setError(json.error || 'Upload failed');
      } else {
        onUploaded(json);
        onChange(json.url);
      }
    } catch {
      setError('Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="dh-admin__field">
      <span className="dh-admin__label">{label}</span>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <img
          src={value || '/uploads/starter/hero-waffle.webp'}
          alt=""
          className="dh-admin__thumb"
        />

        <div style={{ flex: 1, minWidth: 220, display: 'grid', gap: 8 }}>
          <input
            className="dh-admin__input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/uploads/..."
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <label className="dh-btn dh-btn--primary dh-btn--sm" style={{ cursor: 'pointer' }}>
              <span>{uploading ? 'Optimizing...' : 'Upload photo'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif"
                hidden
                onChange={handleFile}
              />
            </label>
            <button
              type="button"
              className="dh-btn dh-btn--ghost dh-btn--sm"
              onClick={() => setPickerOpen((prev) => !prev)}
            >
              {pickerOpen ? 'Close gallery' : 'Choose existing'}
            </button>
          </div>
          {error && <span style={{ color: 'var(--accent)', fontSize: 13 }}>{error}</span>}
        </div>
      </div>

      {pickerOpen && (
        <div className="dh-admin__media-grid" style={{ marginTop: 12 }}>
          {library.map((asset) => (
            <button
              key={asset.url}
              type="button"
              className="dh-admin__media-tile"
              style={{
                borderColor: value === asset.url ? 'var(--accent)' : undefined,
                textAlign: 'left',
              }}
              onClick={() => {
                onChange(asset.url);
                setPickerOpen(false);
              }}
            >
              <img src={asset.url} alt={asset.name} />
              <span style={{ padding: 6, fontSize: 12, wordBreak: 'break-all' }}>
                {asset.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

'use client';

import { useState, type FormEvent } from 'react';
import type { SignatureWaffle } from '@/lib/cms/types';
import { MediaField, type MediaAsset } from './MediaField';

interface SignaturesEditorProps {
  signatures: SignatureWaffle[];
  library: MediaAsset[];
  onChange: (sigs: SignatureWaffle[]) => void;
  onUploaded: (asset: MediaAsset) => void;
  notify: (msg: string) => void;
}

export function SignaturesEditor({
  signatures,
  library,
  onChange,
  onUploaded,
  notify,
}: SignaturesEditorProps) {
  const [saving, setSaving] = useState(false);

  const updateOne = (idx: number, patch: Partial<SignatureWaffle>) => {
    const next = [...signatures];
    next[idx] = { ...next[idx], ...patch };
    onChange(next);
  };

  const handleSaveAll = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/content/signatures', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signatures),
      });
      if (res.ok) {
        notify('Signature scenes saved');
      } else {
        notify('Validation failed saving signatures');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveAll}>
      {signatures.map((sig, idx) => (
        <div key={sig.id} className="dh-admin__card">
          <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
            {sig.indexLabel} ({sig.theme})
          </h3>
          <div className="dh-admin__grid-2">
            <label className="dh-admin__field">
              <span className="dh-admin__label">Display title</span>
              <input
                className="dh-admin__input"
                value={sig.title}
                onChange={(e) => updateOne(idx, { title: e.target.value })}
              />
            </label>
            <label className="dh-admin__field">
              <span className="dh-admin__label">HUD short name</span>
              <input
                className="dh-admin__input"
                value={sig.shortName}
                onChange={(e) => updateOne(idx, { shortName: e.target.value })}
              />
            </label>
            <label className="dh-admin__field">
              <span className="dh-admin__label">Background outline word</span>
              <input
                className="dh-admin__input"
                value={sig.outlineWord}
                onChange={(e) => updateOne(idx, { outlineWord: e.target.value })}
              />
            </label>
            <label className="dh-admin__field">
              <span className="dh-admin__label">Ingredients (comma separated)</span>
              <input
                className="dh-admin__input"
                value={sig.ingredients.join(', ')}
                onChange={(e) =>
                  updateOne(idx, {
                    ingredients: e.target.value
                      .split(',')
                      .map((s) => s.trim())
                      .filter(Boolean),
                  })
                }
              />
            </label>
          </div>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Story description</span>
            <textarea
              className="dh-admin__textarea"
              value={sig.description}
              onChange={(e) => updateOne(idx, { description: e.target.value })}
            />
          </label>
          <MediaField
            label="Scene waffle photo"
            value={sig.image}
            folder="signatures"
            library={library}
            onChange={(url) => updateOne(idx, { image: url })}
            onUploaded={onUploaded}
          />
        </div>
      ))}

      <button type="submit" disabled={saving} className="dh-btn dh-btn--primary">
        {saving ? 'Saving...' : 'Save all signature scenes'}
      </button>
    </form>
  );
}

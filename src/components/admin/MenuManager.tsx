'use client';

import { useState, type FormEvent } from 'react';
import type { MenuCategory, MenuItem } from '@/lib/cms/types';
import { MediaField, type MediaAsset } from './MediaField';

interface MenuManagerProps {
  items: MenuItem[];
  currency: string;
  library: MediaAsset[];
  onChange: (items: MenuItem[]) => void;
  onUploaded: (asset: MediaAsset) => void;
  notify: (msg: string) => void;
}

const EMPTY_FORM = {
  name: '',
  category: 'Classic' as MenuCategory,
  price: 240,
  description: '',
  image: '/uploads/starter/menu-classic.webp',
  imageAlt: '',
  available: true,
};

export function MenuManager({
  items,
  currency,
  library,
  onChange,
  onUploaded,
  notify,
}: MenuManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const startEdit = (item: MenuItem) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      image: item.image,
      imageAlt: item.imageAlt,
      available: item.available,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        const current = items.find((i) => i.id === editingId);
        const payload: MenuItem = {
          ...form,
          id: editingId,
          price: Number(form.price),
          imageAlt: form.imageAlt || form.name,
          order: current?.order ?? items.length + 1,
        };
        const res = await fetch('/api/content/menu', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = (await res.json()) as { data?: MenuItem; error?: string };
        if (!res.ok || !json.data) {
          notify(json.error || 'Could not update item');
        } else {
          onChange(items.map((i) => (i.id === editingId ? json.data! : i)));
          notify('Menu item updated');
          resetForm();
        }
      } else {
        const res = await fetch('/api/content/menu', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            imageAlt: form.imageAlt || form.name,
            order: items.length + 1,
          }),
        });
        const json = (await res.json()) as { data?: MenuItem; error?: string };
        if (!res.ok || !json.data) {
          notify(json.error || 'Could not create item');
        } else {
          onChange([...items, json.data]);
          notify('New waffle added to menu');
          resetForm();
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/content/menu?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      onChange(items.filter((i) => i.id !== id));
      if (editingId === id) resetForm();
      notify('Menu item deleted');
    } else {
      notify('Failed to delete item');
    }
  };

  const moveItem = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const reordered = [...items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);
    const normalized = reordered.map((item, idx) => ({ ...item, order: idx + 1 }));

    const res = await fetch('/api/content/menu', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(normalized),
    });
    if (res.ok) {
      onChange(normalized);
      notify('Menu order saved');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="dh-admin__card">
        <h2 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          {editingId ? 'Edit menu item' : 'Add new menu item'}
        </h2>

        <div className="dh-admin__grid-2">
          <label className="dh-admin__field">
            <span className="dh-admin__label">Item name</span>
            <input
              className="dh-admin__input"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Hazelnut Praline Press"
            />
          </label>

          <label className="dh-admin__field">
            <span className="dh-admin__label">Category</span>
            <select
              className="dh-admin__select"
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as MenuCategory })
              }
            >
              <option value="Classic">Classic</option>
              <option value="Fruity">Fruity</option>
              <option value="Loaded">Loaded</option>
              <option value="Drinks">Drinks</option>
            </select>
          </label>

          <label className="dh-admin__field">
            <span className="dh-admin__label">Price ({currency})</span>
            <input
              type="number"
              min={0}
              step="1"
              required
              className="dh-admin__input"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            />
          </label>

          <label className="dh-admin__field">
            <span className="dh-admin__label">Image alt text</span>
            <input
              className="dh-admin__input"
              value={form.imageAlt}
              onChange={(e) => setForm({ ...form, imageAlt: e.target.value })}
              placeholder="Golden waffle topped with praline"
            />
          </label>
        </div>

        <label className="dh-admin__field">
          <span className="dh-admin__label">2-line description</span>
          <textarea
            className="dh-admin__textarea"
            required
            maxLength={180}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        <MediaField
          label="Item photo"
          value={form.image}
          folder="menu"
          library={library}
          onChange={(url) => setForm({ ...form, image: url })}
          onUploaded={onUploaded}
        />

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={form.available}
            onChange={(e) => setForm({ ...form, available: e.target.checked })}
          />
          <span>Available on storefront</span>
        </label>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" disabled={saving} className="dh-btn dh-btn--primary">
            {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add to menu'}
          </button>
          {editingId && (
            <button type="button" className="dh-btn dh-btn--ghost" onClick={resetForm}>
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="dh-admin__card">
        <h3 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          Current Menu ({items.length})
        </h3>
        <div className="dh-admin__list">
          {items.map((item, idx) => (
            <div key={item.id} className="dh-admin__row">
              <img src={item.image} alt={item.imageAlt} className="dh-admin__thumb" />
              <div>
                <div style={{ fontWeight: 700 }}>
                  {item.name} · {currency}
                  {item.price}
                </div>
                <div style={{ fontSize: 13, color: 'var(--ink-2)' }}>
                  {item.category} {!item.available ? '· Hidden' : ''}
                </div>
                <div style={{ fontSize: 14, marginTop: 4 }}>{item.description}</div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  onClick={() => moveItem(idx, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  onClick={() => moveItem(idx, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  onClick={() => startEdit(item)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  style={{ color: 'var(--accent)' }}
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

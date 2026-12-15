'use client';

import { useState, type FormEvent } from 'react';
import type { AvatarTheme, ReviewCardColor, ReviewItem } from '@/lib/cms/types';

interface ReviewManagerProps {
  reviews: ReviewItem[];
  onChange: (reviews: ReviewItem[]) => void;
  notify: (msg: string) => void;
}

const EMPTY_REVIEW = {
  author: '',
  handle: '',
  initials: '',
  quote: '',
  rating: 5,
  cardColor: 'cream' as ReviewCardColor,
  avatarTheme: 'chocolate' as AvatarTheme,
};

export function ReviewManager({ reviews, onChange, notify }: ReviewManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_REVIEW);

  const startEdit = (review: ReviewItem) => {
    setEditingId(review.id);
    setForm({
      author: review.author,
      handle: review.handle,
      initials: review.initials,
      quote: review.quote,
      rating: review.rating,
      cardColor: review.cardColor,
      avatarTheme: review.avatarTheme,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_REVIEW);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const method = editingId ? 'PATCH' : 'POST';
    const body = editingId
      ? { ...form, id: editingId, rating: Number(form.rating), order: 1 }
      : { ...form, rating: Number(form.rating), order: reviews.length + 1 };

    const res = await fetch('/api/content/reviews', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as { data?: ReviewItem; error?: string };
    if (!res.ok || !json.data) {
      notify(json.error || 'Could not save review');
      return;
    }

    if (editingId) {
      onChange(reviews.map((r) => (r.id === editingId ? json.data! : r)));
      notify('Review updated');
    } else {
      onChange([...reviews, json.data]);
      notify('Review added');
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/content/reviews?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      onChange(reviews.filter((r) => r.id !== id));
      notify('Review deleted');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="dh-admin__card">
        <h2 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          {editingId ? 'Edit customer review' : 'Add customer review'}
        </h2>

        <div className="dh-admin__grid-2">
          <label className="dh-admin__field">
            <span className="dh-admin__label">Customer name</span>
            <input
              className="dh-admin__input"
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Handle or source (e.g. Google)</span>
            <input
              className="dh-admin__input"
              required
              value={form.handle}
              onChange={(e) => setForm({ ...form, handle: e.target.value })}
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Avatar initials (1–3 chars)</span>
            <input
              className="dh-admin__input"
              required
              maxLength={3}
              value={form.initials}
              onChange={(e) => setForm({ ...form, initials: e.target.value.toUpperCase() })}
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Rating (1–5)</span>
            <input
              type="number"
              min={1}
              max={5}
              className="dh-admin__input"
              value={form.rating}
              onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Card colour</span>
            <select
              className="dh-admin__select"
              value={form.cardColor}
              onChange={(e) =>
                setForm({ ...form, cardColor: e.target.value as ReviewCardColor })
              }
            >
              <option value="cream">Cream (#FFFBEF)</option>
              <option value="strawberry">Strawberry (#F7A8BA)</option>
              <option value="caramel">Caramel (#F2C48A)</option>
            </select>
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Avatar style</span>
            <select
              className="dh-admin__select"
              value={form.avatarTheme}
              onChange={(e) =>
                setForm({ ...form, avatarTheme: e.target.value as AvatarTheme })
              }
            >
              <option value="chocolate">Chocolate</option>
              <option value="butter">Butter</option>
            </select>
          </label>
        </div>

        <label className="dh-admin__field">
          <span className="dh-admin__label">Quote</span>
          <textarea
            className="dh-admin__textarea"
            required
            maxLength={260}
            value={form.quote}
            onChange={(e) => setForm({ ...form, quote: e.target.value })}
          />
        </label>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="dh-btn dh-btn--primary">
            {editingId ? 'Save review' : 'Add review'}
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
          Reviews ({reviews.length}) — first 4 display on the storefront
        </h3>
        <div className="dh-admin__list">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="dh-admin__row"
              style={{ gridTemplateColumns: '48px 1fr auto' }}
            >
              <span className={`dh-review-card__avatar dh-review-card__avatar--${rev.avatarTheme}`}>
                {rev.initials}
              </span>
              <div>
                <div style={{ fontWeight: 700 }}>
                  {rev.author} ({rev.handle}) · {rev.rating}/5
                </div>
                <div style={{ fontSize: 14, color: 'var(--ink-2)' }}>{rev.quote}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  onClick={() => startEdit(rev)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  style={{ color: 'var(--accent)' }}
                  onClick={() => handleDelete(rev.id)}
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

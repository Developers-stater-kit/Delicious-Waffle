'use client';

import { useState, type FormEvent } from 'react';
import type { InstagramPost } from '@/lib/cms/types';
import { MediaField, type MediaAsset } from './MediaField';

interface InstagramManagerProps {
  posts: InstagramPost[];
  library: MediaAsset[];
  onChange: (posts: InstagramPost[]) => void;
  onUploaded: (asset: MediaAsset) => void;
  notify: (msg: string) => void;
}

const EMPTY_POST = {
  handle: '@delicioushouse',
  caption: '',
  image: '/uploads/starter/ig-1.webp',
  imageAlt: '',
  permalink: 'https://instagram.com',
  featuredSpan: false,
};

export function InstagramManager({
  posts,
  library,
  onChange,
  onUploaded,
  notify,
}: InstagramManagerProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_POST);

  const startEdit = (post: InstagramPost) => {
    setEditingId(post.id);
    setForm({
      handle: post.handle,
      caption: post.caption,
      image: post.image,
      imageAlt: post.imageAlt,
      permalink: post.permalink,
      featuredSpan: post.featuredSpan,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(EMPTY_POST);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const method = editingId ? 'PATCH' : 'POST';
    const body = editingId
      ? {
          ...form,
          id: editingId,
          imageAlt: form.imageAlt || form.caption,
          order: 1,
        }
      : {
          ...form,
          imageAlt: form.imageAlt || form.caption,
          order: posts.length + 1,
        };

    const res = await fetch('/api/content/instagram', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as { data?: InstagramPost; error?: string };
    if (!res.ok || !json.data) {
      notify(json.error || 'Could not save Instagram post');
      return;
    }

    if (editingId) {
      onChange(posts.map((p) => (p.id === editingId ? json.data! : p)));
      notify('Instagram tile updated');
    } else {
      onChange([...posts, json.data]);
      notify('Instagram tile added');
    }
    resetForm();
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/content/instagram?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      onChange(posts.filter((p) => p.id !== id));
      notify('Instagram tile removed');
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit} className="dh-admin__card">
        <h2 className="dh-menu-card__name" style={{ marginBottom: 16 }}>
          {editingId ? 'Edit Instagram tile' : 'Add Instagram tile'}
        </h2>

        <div className="dh-admin__grid-2">
          <label className="dh-admin__field">
            <span className="dh-admin__label">Handle</span>
            <input
              className="dh-admin__input"
              required
              value={form.handle}
              onChange={(e) => setForm({ ...form, handle: e.target.value })}
            />
          </label>
          <label className="dh-admin__field">
            <span className="dh-admin__label">Post URL</span>
            <input
              className="dh-admin__input"
              value={form.permalink}
              onChange={(e) => setForm({ ...form, permalink: e.target.value })}
            />
          </label>
        </div>

        <label className="dh-admin__field">
          <span className="dh-admin__label">Caption / Alt summary</span>
          <input
            className="dh-admin__input"
            required
            value={form.caption}
            onChange={(e) => setForm({ ...form, caption: e.target.value })}
          />
        </label>

        <MediaField
          label="Tile photo"
          value={form.image}
          folder="instagram"
          library={library}
          onChange={(url) => setForm({ ...form, image: url })}
          onUploaded={onUploaded}
        />

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <input
            type="checkbox"
            checked={form.featuredSpan}
            onChange={(e) => setForm({ ...form, featuredSpan: e.target.checked })}
          />
          <span>Tall 2-row tile on desktop grid</span>
        </label>

        <div style={{ display: 'flex', gap: 12 }}>
          <button type="submit" className="dh-btn dh-btn--primary">
            {editingId ? 'Save tile' : 'Add tile'}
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
          Wall Tiles ({posts.length})
        </h3>
        <div className="dh-admin__list">
          {posts.map((post) => (
            <div key={post.id} className="dh-admin__row">
              <img src={post.image} alt={post.imageAlt} className="dh-admin__thumb" />
              <div>
                <div style={{ fontWeight: 700 }}>
                  {post.handle} {post.featuredSpan ? '· Tall tile' : ''}
                </div>
                <div style={{ fontSize: 14, color: 'var(--ink-2)' }}>{post.caption}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  onClick={() => startEdit(post)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="dh-btn dh-btn--ghost dh-btn--sm"
                  style={{ color: 'var(--accent)' }}
                  onClick={() => handleDelete(post.id)}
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

'use client';

import type { RefObject } from 'react';
import type { InstagramPost } from '@/lib/cms/types';

interface InstagramWallProps {
  sectionRef: RefObject<HTMLElement | null>;
  hashtag: string;
  instagramUrl: string;
  posts: InstagramPost[];
}

export function InstagramWall({
  sectionRef,
  hashtag,
  instagramUrl,
  posts,
}: InstagramWallProps) {
  return (
    <section ref={sectionRef} id="instagram" className="dh-section">
      <div className="dh-container">
        <div className="dh-ig__top">
          <div className="dh-section-header" style={{ marginBottom: 0 }}>
            <span className="dh-eyebrow">Community wall</span>
            <h2 className="dh-h2 dh-reveal-heading">{hashtag}</h2>
          </div>

          <a
            href={instagramUrl || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="dh-btn dh-btn--ghost"
            data-magnetic
          >
            Follow
          </a>
        </div>

        <div className="dh-ig__grid">
          {posts.map((post, idx) => {
            const isTall = post.featuredSpan || idx === 0 || idx === 2;
            return (
              <a
                key={post.id}
                href={post.permalink || instagramUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className={`dh-ig-tile ${isTall ? 'dh-ig-tile--tall' : ''}`}
                data-cursor-label="Open"
              >
                <img
                  src={post.image}
                  alt={post.imageAlt}
                  className="dh-ig-tile__img"
                  loading="lazy"
                />
                <span className="dh-ig-tile__chip">{post.handle}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}

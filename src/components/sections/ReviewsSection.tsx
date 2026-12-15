'use client';

import { useRef } from 'react';
import { useReviewsFanOut } from '@/animations/useReviewsFanOut';
import { StarIcon } from '@/components/ui/Icons';
import { RoundSticker } from '@/components/ui/RoundSticker';
import type { ReviewItem } from '@/lib/cms/types';

const SPRINKLE_POSITIONS = [
  { top: '14%', left: '8%', color: '#C7324F' },
  { top: '26%', left: '84%', color: '#2B1810' },
  { top: '52%', left: '4%', color: '#D98B3A' },
  { top: '76%', left: '90%', color: '#C7324F' },
  { top: '84%', left: '16%', color: '#2B1810' },
  { top: '18%', left: '54%', color: '#D98B3A' },
];

export function ReviewsSection({ reviews }: { reviews: ReviewItem[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  useReviewsFanOut(sectionRef);

  const visibleReviews = reviews.slice(0, 4);

  return (
    <section ref={sectionRef} id="reviews" className="dh-section dh-reviews">
      <div className="dh-reviews__outline" aria-hidden="true">
        OBSESSED ✦ SO GOOD ✦ OBSESSED ✦ SO GOOD
      </div>

      <div className="dh-reviews__sprinkles" aria-hidden="true">
        {SPRINKLE_POSITIONS.map((sp, i) => (
          <span
            key={i}
            className="dh-sprinkle"
            style={{ top: sp.top, left: sp.left, backgroundColor: sp.color }}
          />
        ))}
      </div>

      <div className="dh-container">
        <div className="dh-reviews__header">
          <div>
            <span className="dh-eyebrow" style={{ display: 'block', marginBottom: 16 }}>
              Reviews
            </span>
            <h2 className="dh-reviews__h2">
              <span className="dh-reviews__word" style={{ display: 'inline-block' }}>
                Written{' '}
              </span>
              <span className="dh-reviews__word" style={{ display: 'inline-block' }}>
                with{' '}
              </span>
              <span className="dh-reviews__word" style={{ display: 'inline-block' }}>
                their{' '}
              </span>
              <span className="dh-reviews__word" style={{ display: 'inline-block' }}>
                mouths{' '}
              </span>
              <span className="dh-reviews__full-wrap">
                <span className="dh-reviews__word" style={{ display: 'inline-block' }}>
                  full.
                </span>
                <svg
                  className="dh-reviews__scribble"
                  viewBox="0 0 220 22"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    className="dh-reviews__scribble-path"
                    d="M4 15 C 58 3, 146 21, 214 7"
                    stroke="currentColor"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h2>
          </div>

          <RoundSticker
            text="HEART ✦ EYES ✦ ONLY ✦ "
            className="dh-reviews__sticker"
          />
        </div>

        <div className="dh-reviews__track">
          {visibleReviews.map((review, idx) => (
            <article
              key={review.id}
              className={`dh-review-card dh-review-card--${review.cardColor} dh-review-card--${idx}`}
              data-cursor-label="Mmm"
            >
              <span className="dh-review-card__quote-mark" aria-hidden="true">
                “
              </span>

              <div
                className="dh-review-card__stars"
                role="img"
                aria-label={`${review.rating} out of 5 stars`}
              >
                {Array.from({ length: 5 }).map((_, starIdx) => (
                  <span
                    key={starIdx}
                    className="dh-review-star"
                    style={{ opacity: starIdx < review.rating ? 1 : 0.25 }}
                  >
                    <StarIcon />
                  </span>
                ))}
              </div>

              <p style={{ fontSize: 16, lineHeight: 1.55 }}>{review.quote}</p>

              <div className="dh-review-card__author">
                <span
                  className={`dh-review-card__avatar dh-review-card__avatar--${review.avatarTheme}`}
                >
                  {review.initials}
                </span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{review.author}</div>
                  <div style={{ fontSize: 13, opacity: 0.72 }}>{review.handle}</div>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="dh-reviews__swipe-hint">Swipe for more →</p>
      </div>
    </section>
  );
}

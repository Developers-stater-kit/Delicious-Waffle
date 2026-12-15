import { readJsonCollection, writeJsonCollection } from './jsonAdapter';
import { fetchSanityStorefront } from './sanityAdapter';
import type {
  CollectionName,
  FullStorefrontPayload,
  InstagramPost,
  MenuItem,
  NewsletterRecord,
  OrderRecord,
  ReviewItem,
  SignatureWaffle,
  SiteConfig,
} from './types';

export function getCmsProvider(): 'json' | 'sanity' {
  return process.env.CMS_PROVIDER === 'sanity' ? 'sanity' : 'json';
}

export async function getStorefrontData(): Promise<FullStorefrontPayload> {
  if (getCmsProvider() === 'sanity') {
    return fetchSanityStorefront();
  }

  const [site, signatures, menu, reviews, instagram] = await Promise.all([
    readJsonCollection<SiteConfig>('site'),
    readJsonCollection<SignatureWaffle[]>('signatures'),
    readJsonCollection<MenuItem[]>('menu'),
    readJsonCollection<ReviewItem[]>('reviews'),
    readJsonCollection<InstagramPost[]>('instagram'),
  ]);

  return {
    site,
    signatures: [...signatures].sort((a, b) => a.order - b.order),
    menu: [...menu].sort((a, b) => a.order - b.order),
    reviews: [...reviews].sort((a, b) => a.order - b.order),
    instagram: [...instagram].sort((a, b) => a.order - b.order),
  };
}

export async function getCollection<T>(collection: CollectionName): Promise<T> {
  return readJsonCollection<T>(collection);
}

export async function saveCollection<T>(
  collection: CollectionName,
  data: T
): Promise<void> {
  await writeJsonCollection(collection, data);
}

export async function appendOrderRecord(order: OrderRecord): Promise<void> {
  const existing = await readJsonCollection<OrderRecord[]>('orders');
  await writeJsonCollection('orders', [order, ...existing]);
}

export async function appendNewsletterRecord(
  entry: NewsletterRecord
): Promise<{ duplicate: boolean }> {
  const existing = await readJsonCollection<NewsletterRecord[]>('newsletter');
  const normalized = entry.email.toLowerCase();
  if (existing.some((item) => item.email.toLowerCase() === normalized)) {
    return { duplicate: true };
  }
  await writeJsonCollection('newsletter', [entry, ...existing]);
  return { duplicate: false };
}

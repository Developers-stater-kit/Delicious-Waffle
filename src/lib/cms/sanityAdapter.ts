import type {
  FullStorefrontPayload,
  InstagramPost,
  MenuItem,
  ReviewItem,
  SignatureWaffle,
  SiteConfig,
} from './types';

function getSanityConfig() {
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
  if (!projectId) {
    throw new Error(
      'Sanity provider selected, but NEXT_PUBLIC_SANITY_PROJECT_ID is missing.'
    );
  }
  return { projectId, dataset };
}

async function querySanity<T>(groq: string): Promise<T> {
  const { projectId, dataset } = getSanityConfig();
  const url = new URL(
    `https://${projectId}.api.sanity.io/v2024-10-01/data/query/${dataset}`
  );
  url.searchParams.set('query', groq);

  const headers: HeadersInit = {};
  if (process.env.SANITY_API_TOKEN) {
    headers.Authorization = `Bearer ${process.env.SANITY_API_TOKEN}`;
  }

  const res = await fetch(url.toString(), {
    headers,
    next: { revalidate: 60 },
  });
  if (!res.ok) {
    throw new Error(`Sanity query failed (${res.status})`);
  }
  const body = (await res.json()) as { result: T };
  return body.result;
}

export async function fetchSanityStorefront(): Promise<FullStorefrontPayload> {
  const groq = `{
    "site": *[_type == "siteSettings"][0],
    "signatures": *[_type == "signatureWaffle"] | order(order asc),
    "menu": *[_type == "menuItem"] | order(order asc),
    "reviews": *[_type == "review"] | order(order asc),
    "instagram": *[_type == "instagramPost"] | order(order asc)
  }`;

  return querySanity<{
    site: SiteConfig;
    signatures: SignatureWaffle[];
    menu: MenuItem[];
    reviews: ReviewItem[];
    instagram: InstagramPost[];
  }>(groq);
}

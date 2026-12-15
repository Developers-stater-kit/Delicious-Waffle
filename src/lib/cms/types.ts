export type MenuCategory = 'Classic' | 'Fruity' | 'Loaded' | 'Drinks';

export type SignatureTheme = 'chocolate' | 'strawberry' | 'biscoff';

export type ReviewCardColor = 'cream' | 'strawberry' | 'caramel';
export type AvatarTheme = 'chocolate' | 'butter';

export interface HoursRow {
  days: string;
  time: string;
}

export interface AboutPoint {
  icon: 'flame' | 'camera' | 'coffee';
  title: string;
  description: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    tagline: string;
    handle: string;
    hashtag: string;
    currencySymbol: string;
    marqueeTop: string[];
    marqueeBottom: string;
  };
  hero: {
    pill: string;
    headlineLine1: string;
    headlineLine2: string;
    headlineHighlight: string;
    subCopy: string;
    primaryCta: string;
    secondaryCta: string;
    metaItems: string[];
    stickerText: string;
    image: string;
    imageAlt: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    story: string;
    mainImage: string;
    mainImageAlt: string;
    polaroidImage: string;
    polaroidImageAlt: string;
    polaroidCaption: string;
    points: AboutPoint[];
  };
  findUs: {
    eyebrow: string;
    heading: string;
    addressLine1: string;
    addressLine2: string;
    phone: string;
    email: string;
    googleMapsUrl: string;
    googleMapsEmbedUrl: string;
    hours: HoursRow[];
  };
  footer: {
    whatsappEyebrow: string;
    whatsappLabel: string;
    whatsappNumber: string;
    whatsappDefaultMessage: string;
    instagramUrl: string;
    tiktokUrl: string;
    copyrightYear: string;
  };
  policies: {
    foodSafetyTitle: string;
    foodSafetyBody: string;
    termsTitle: string;
    termsBody: string;
  };
}

export interface SignatureWaffle {
  id: string;
  indexLabel: string;
  theme: SignatureTheme;
  title: string;
  shortName: string;
  description: string;
  ingredients: string[];
  outlineWord: string;
  ctaLabel: string;
  menuItemId: string;
  image: string;
  imageAlt: string;
  order: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  description: string;
  image: string;
  imageAlt: string;
  available: boolean;
  order: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  handle: string;
  initials: string;
  quote: string;
  rating: number;
  cardColor: ReviewCardColor;
  avatarTheme: AvatarTheme;
  order: number;
}

export interface InstagramPost {
  id: string;
  handle: string;
  caption: string;
  image: string;
  imageAlt: string;
  permalink: string;
  featuredSpan: boolean;
  order: number;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  items: Array<{ id: string; name: string; price: number; quantity: number }>;
  total: number;
  status: 'new' | 'preparing' | 'completed';
  createdAt: string;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface FullStorefrontPayload {
  site: SiteConfig;
  signatures: SignatureWaffle[];
  menu: MenuItem[];
  reviews: ReviewItem[];
  instagram: InstagramPost[];
}

export type CollectionName =
  | 'site'
  | 'signatures'
  | 'menu'
  | 'reviews'
  | 'instagram'
  | 'orders'
  | 'newsletter';

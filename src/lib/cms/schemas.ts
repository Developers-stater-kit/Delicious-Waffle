import { z } from 'zod';
import { isValidPhoneNumber } from '@/lib/validation/phone';

const safeUrlOrPath = z
  .string()
  .trim()
  .min(1)
  .max(500)
  .refine(
    (val) =>
      val.startsWith('/') ||
      val.startsWith('https://') ||
      val.startsWith('http://'),
    'Must be a local /uploads path or http(s) URL'
  );

const optionalUrl = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) => val === '' || val.startsWith('https://') || val.startsWith('http://'),
    'Must be empty or a valid http(s) URL'
  );

export const menuItemSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  name: z.string().trim().min(2).max(80),
  category: z.enum(['Classic', 'Fruity', 'Loaded', 'Drinks']),
  price: z.number().finite().min(0).max(99999),
  description: z.string().trim().min(4).max(180),
  image: safeUrlOrPath,
  imageAlt: z.string().trim().min(2).max(160),
  available: z.boolean().default(true),
  order: z.number().int().min(0).max(9999).default(0),
});

export const menuItemCreateSchema = menuItemSchema.omit({ id: true }).extend({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/).optional(),
});

export const reviewItemSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  author: z.string().trim().min(1).max(60),
  handle: z.string().trim().min(1).max(50),
  initials: z.string().trim().min(1).max(3).toUpperCase(),
  quote: z.string().trim().min(5).max(260),
  rating: z.number().int().min(1).max(5).default(5),
  cardColor: z.enum(['cream', 'strawberry', 'caramel']),
  avatarTheme: z.enum(['chocolate', 'butter']),
  order: z.number().int().min(0).max(9999).default(0),
});

export const reviewCreateSchema = reviewItemSchema.omit({ id: true }).extend({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/).optional(),
});

export const instagramPostSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  handle: z.string().trim().min(2).max(50),
  caption: z.string().trim().min(2).max(180),
  image: safeUrlOrPath,
  imageAlt: z.string().trim().min(2).max(160),
  permalink: optionalUrl,
  featuredSpan: z.boolean().default(false),
  order: z.number().int().min(0).max(9999).default(0),
});

export const instagramCreateSchema = instagramPostSchema.omit({ id: true }).extend({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/).optional(),
});

export const signatureWaffleSchema = z.object({
  id: z.string().trim().min(2).max(80).regex(/^[a-zA-Z0-9_-]+$/),
  indexLabel: z.string().trim().min(2).max(40),
  theme: z.enum(['chocolate', 'strawberry', 'biscoff']),
  title: z.string().trim().min(2).max(60),
  shortName: z.string().trim().min(2).max(40),
  description: z.string().trim().min(8).max(280),
  ingredients: z.array(z.string().trim().min(1).max(32)).min(1).max(8),
  outlineWord: z.string().trim().min(2).max(24),
  ctaLabel: z.string().trim().min(2).max(32),
  menuItemId: z.string().trim().min(2).max(80),
  image: safeUrlOrPath,
  imageAlt: z.string().trim().min(2).max(160),
  order: z.number().int().min(0).max(99),
});

export const siteConfigSchema = z.object({
  brand: z.object({
    name: z.string().trim().min(2).max(40),
    tagline: z.string().trim().min(2).max(80),
    handle: z.string().trim().min(2).max(40),
    hashtag: z.string().trim().min(2).max(40),
    currencySymbol: z.string().trim().min(1).max(5),
    marqueeTop: z.array(z.string().trim().min(1).max(40)).min(2).max(12),
    marqueeBottom: z.string().trim().min(4).max(160),
  }),
  hero: z.object({
    pill: z.string().trim().min(1).max(20),
    headlineLine1: z.string().trim().min(1).max(40),
    headlineLine2: z.string().trim().min(1).max(40),
    headlineHighlight: z.string().trim().min(1).max(40),
    subCopy: z.string().trim().min(8).max(260),
    primaryCta: z.string().trim().min(2).max(30),
    secondaryCta: z.string().trim().min(2).max(36),
    metaItems: z.array(z.string().trim().min(1).max(30)).min(1).max(6),
    stickerText: z.string().trim().min(4).max(60),
    image: safeUrlOrPath,
    imageAlt: z.string().trim().min(2).max(160),
  }),
  about: z.object({
    eyebrow: z.string().trim().min(1).max(30),
    heading: z.string().trim().min(4).max(100),
    story: z.string().trim().min(10).max(500),
    mainImage: safeUrlOrPath,
    mainImageAlt: z.string().trim().min(2).max(160),
    polaroidImage: safeUrlOrPath,
    polaroidImageAlt: z.string().trim().min(2).max(160),
    polaroidCaption: z.string().trim().min(2).max(48),
    points: z
      .array(
        z.object({
          icon: z.enum(['flame', 'camera', 'coffee']),
          title: z.string().trim().min(2).max(40),
          description: z.string().trim().min(4).max(180),
        })
      )
      .min(1)
      .max(4),
  }),
  findUs: z.object({
    eyebrow: z.string().trim().min(1).max(30),
    heading: z.string().trim().min(2).max(60),
    addressLine1: z.string().trim().min(2).max(120),
    addressLine2: z.string().trim().min(2).max(120),
    phone: z.string().trim().min(2).max(40),
    email: z.string().trim().email().max(100),
    googleMapsUrl: optionalUrl,
    googleMapsEmbedUrl: optionalUrl,
    hours: z
      .array(
        z.object({
          days: z.string().trim().min(2).max(40),
          time: z.string().trim().min(2).max(40),
        })
      )
      .min(1)
      .max(7),
  }),
  footer: z.object({
    whatsappEyebrow: z.string().trim().min(1).max(40),
    whatsappLabel: z.string().trim().min(2).max(160),
    whatsappNumber: z.string().trim().min(6).max(30),
    whatsappDefaultMessage: z.string().trim().min(2).max(200),
    instagramUrl: optionalUrl,
    tiktokUrl: optionalUrl,
    copyrightYear: z.string().trim().min(4).max(10),
  }),
  policies: z.object({
    foodSafetyTitle: z.string().trim().min(2).max(100),
    foodSafetyBody: z.string().trim().min(10).max(2000),
    termsTitle: z.string().trim().min(2).max(100),
    termsBody: z.string().trim().min(10).max(2000),
  }),
});

export const orderSubmissionSchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your name').max(80),
  customerPhone: z
    .string()
    .trim()
    .max(24)
    .refine(
      isValidPhoneNumber,
      'Please enter a valid phone number (10–15 digits, numbers only)'
    ),
  notes: z.string().trim().max(240).default(''),
  items: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        quantity: z.number().int().min(1).max(30),
      })
    )
    .min(1)
    .max(30),
});

export const newsletterSchema = z.object({
  email: z.string().trim().email().max(120),
});

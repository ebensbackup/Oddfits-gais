export type ProductCategory =
  | 'Graphic Tees'
  | 'Hoodies'
  | 'Bottoms'
  | 'Accessories'
  | 'Outerwear'
  | 'Sets';

export type ProductStatus = 'In Stock' | 'Preorder' | 'Sold Out' | 'Limited Run';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Graphic Tees',
  'Hoodies',
  'Bottoms',
  'Accessories',
  'Outerwear',
  'Sets',
];

export const PRODUCT_STATUSES: ProductStatus[] = [
  'In Stock',
  'Preorder',
  'Sold Out',
  'Limited Run',
];

export const STANDARD_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'One Size'];

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: ProductCategory;
  collectionIds: string[];
  sizes: string[];
  colors: string[];
  status: ProductStatus;
  images: string[];
  featured: boolean;
  createdAt?: string | null;
  updatedAt?: string | null;
  ownerId?: string;
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  featured: boolean;
  sortOrder: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  ownerId?: string;
}

export interface StyleInspoLook {
  id: string;
  title: string;
  caption: string;
  image: string;
  stylingNotes: string;
  location: string;
  linkedProductIds: string[];
  sortOrder: number;
  createdAt?: string | null;
  updatedAt?: string | null;
  ownerId?: string;
}

export interface SiteSettings {
  brandName: string;
  slogan: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroImage: string;
  announcementText: string;
  announcementEnabled: boolean;
  aboutHeading: string;
  aboutBody: string;
  whatsappNumber: string;
  instagramHandle: string;
  supportEmail: string;
  locationText: string;
  updatedAt?: string | null;
  ownerId?: string;
}

export interface CartItem {
  key: string; // `${productId}__${size}__${color}`
  productId: string;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
  image: string;
  status: ProductStatus;
}

export type PageRoute =
  | { page: 'home' }
  | { page: 'shop'; collectionSlug?: string; category?: ProductCategory | 'All' }
  | { page: 'product'; slug: string }
  | { page: 'collections' }
  | { page: 'collection'; slug: string }
  | { page: 'inspo' }
  | { page: 'about' }
  | { page: 'admin' };

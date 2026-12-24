import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type CartItem,
  type Collection,
  type Product,
  type ProductCategory,
  type ProductStatus,
} from '../types/store';

export const OFFICIAL_WHATSAPP_NUMBER = '+234 814 659 3655';

export function formatNaira(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₦${safeAmount.toLocaleString('en-NG')}`;
}

export function normalizeWhatsAppDigits(phone: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    return `234${digits.slice(1)}`;
  }
  return digits;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > 1000) return false;
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

export function parsePriceInput(raw: string): number {
  const cleaned = raw.replace(/[,₦\s]/g, '');
  if (!cleaned) return NaN;
  return Number(cleaned);
}

export function getDirectImageLinkHint(url: string): string | null {
  const trimmed = url.trim().toLowerCase();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    return null;
  }
  if (/^https?:\/\/(www\.)?ibb\.co\/[^/]+/.test(trimmed)) {
    return 'That looks like an ImgBB page link. Copy the "Direct link" starting with https://i.ibb.co/... instead.';
  }
  if (/^https?:\/\/(www\.)?postimg\.cc\/[^/]+/.test(trimmed)) {
    return 'That looks like a Postimages page link. Copy the "Direct link" starting with https://i.postimg.cc/... instead.';
  }
  if (/^https?:\/\/drive\.google\.com\//.test(trimmed)) {
    return 'Google Drive links do not render directly as store photos. Upload to ImgBB or Postimages and copy the Direct link.';
  }
  return null;
}

export function buildProductOrderMessage(
  product: { name: string; price: number },
  size: string,
  quantity: number,
  color?: string
): string {
  const safeQty = Math.max(1, Math.floor(quantity || 1));
  const lines = [
    'Hello ODD. FITS!',
    'I would like to place an order.',
    `Product: ${product.name}`,
    `Price: ${formatNaira(product.price)}`,
    `Size: ${size || 'Standard'}`,
  ];
  if (color && color.trim().length > 0) {
    lines.push(`Colour: ${color.trim()}`);
  }
  lines.push(`Quantity: ${safeQty}`);
  if (safeQty > 1) {
    lines.push(`Total: ${formatNaira(product.price * safeQty)}`);
  }
  lines.push('Please provide ordering and delivery information.');
  return lines.join('\n');
}

export function buildCartOrderMessage(items: CartItem[]): string {
  if (items.length === 0) {
    return 'Hello ODD. FITS! I would like to inquire about your latest drops.';
  }
  const lines: string[] = [
    'Hello ODD. FITS!',
    'I would like to place an order for the following items:',
    '',
  ];
  items.forEach((item, index) => {
    const colorSuffix = item.color ? ` · Colour: ${item.color}` : '';
    lines.push(
      `${index + 1}. ${item.name} — ${formatNaira(item.price)} (Size: ${item.size}${colorSuffix} · Qty: ${item.quantity})`
    );
  });
  lines.push('');
  lines.push(`Subtotal: ${formatNaira(calculateCartSubtotal(items))}`);
  lines.push('Please provide ordering and delivery information.');
  return lines.join('\n');
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = normalizeWhatsAppDigits(phone || OFFICIAL_WHATSAPP_NUMBER);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function calculateCartSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => {
    const qty = Math.max(0, Math.floor(item.quantity || 0));
    const price = Number.isFinite(item.price) ? Math.max(0, item.price) : 0;
    return sum + price * qty;
  }, 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, Math.floor(item.quantity || 0)), 0);
}

export function makeCartKey(productId: string, size: string, color: string): string {
  return `${productId}__${size.trim()}__${color.trim()}`;
}

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc';

export interface FilterOptions {
  search?: string;
  collectionId?: string | 'All';
  category?: ProductCategory | 'All';
  status?: ProductStatus | 'All';
  sort?: SortOption;
}

export function filterAndSortProducts(
  products: Product[],
  options: FilterOptions
): Product[] {
  const q = (options.search || '').trim().toLowerCase();
  const collectionId = options.collectionId || 'All';
  const category = options.category || 'All';
  const status = options.status || 'All';
  const sort = options.sort || 'featured';

  const filtered = products.filter((product) => {
    if (collectionId !== 'All' && !product.collectionIds.includes(collectionId)) {
      return false;
    }
    if (category !== 'All' && product.category !== category) {
      return false;
    }
    if (status !== 'All' && product.status !== status) {
      return false;
    }
    if (q.length > 0) {
      const haystack = `${product.name} ${product.description} ${product.category} ${product.colors.join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'name-asc':
        return a.name.localeCompare(b.name);
      case 'newest':
        return (b.createdAt || '').localeCompare(a.createdAt || '');
      case 'featured':
      default:
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return a.name.localeCompare(b.name);
    }
  });

  return sorted;
}

export function getNonEmptyCollections(
  collections: Collection[],
  products: Product[]
): Array<Collection & { productCount: number }> {
  const countMap = new Map<string, number>();
  for (const product of products) {
    for (const cid of product.collectionIds) {
      countMap.set(cid, (countMap.get(cid) || 0) + 1);
    }
  }
  return collections
    .map((collection) => ({
      ...collection,
      productCount: countMap.get(collection.id) || 0,
    }))
    .filter((collection) => collection.productCount > 0)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateProductInput(input: {
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string;
  collectionIds: string[];
  sizes: string[];
  colors: string[];
  status: string;
  images: string[];
}): ValidationResult {
  const errors: string[] = [];
  if (!input.name.trim() || input.name.trim().length > 120) {
    errors.push('Product name must be between 1 and 120 characters.');
  }
  if (!/^[a-z0-9-]+$/.test(input.slug) || input.slug.length > 120) {
    errors.push('Product slug may only contain lowercase letters, numbers, and hyphens.');
  }
  if (!input.description.trim() || input.description.trim().length > 2000) {
    errors.push('Product description must be between 1 and 2000 characters.');
  }
  if (!Number.isFinite(input.price) || input.price <= 0 || input.price > 100_000_000) {
    errors.push('Price must be a positive number in Naira.');
  }
  if (!PRODUCT_CATEGORIES.includes(input.category as ProductCategory)) {
    errors.push('Select a valid clothing category.');
  }
  if (!PRODUCT_STATUSES.includes(input.status as ProductStatus)) {
    errors.push('Select a valid availability status.');
  }
  if (input.sizes.length < 1 || input.sizes.length > 10) {
    errors.push('Provide between 1 and 10 sizes.');
  }
  if (input.colors.length > 10) {
    errors.push('Maximum of 10 colours allowed.');
  }
  if (input.collectionIds.length > 10) {
    errors.push('Maximum of 10 collections allowed.');
  }
  if (input.images.length < 1 || input.images.length > 8) {
    errors.push('Provide between 1 and 8 image URLs.');
  } else if (!input.images.every(isValidImageUrl)) {
    errors.push('Every image must be a valid https://, http://, or / asset path.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateCollectionInput(input: {
  name: string;
  slug: string;
  description: string;
  bannerImage: string;
  sortOrder: number;
}): ValidationResult {
  const errors: string[] = [];
  if (!input.name.trim() || input.name.trim().length > 80) {
    errors.push('Collection name must be between 1 and 80 characters.');
  }
  if (!/^[a-z0-9-]+$/.test(input.slug) || input.slug.length > 80) {
    errors.push('Collection slug may only contain lowercase letters, numbers, and hyphens.');
  }
  if (!input.description.trim() || input.description.trim().length > 600) {
    errors.push('Collection description must be between 1 and 600 characters.');
  }
  if (!isValidImageUrl(input.bannerImage)) {
    errors.push('Banner image must be a valid https://, http://, or / asset path.');
  }
  if (!Number.isFinite(input.sortOrder) || input.sortOrder < 0 || input.sortOrder > 1000) {
    errors.push('Sort order must be between 0 and 1000.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateStyleInspoInput(input: {
  title: string;
  caption: string;
  image: string;
  stylingNotes: string;
  location: string;
  linkedProductIds: string[];
}): ValidationResult {
  const errors: string[] = [];
  if (!input.title.trim() || input.title.trim().length > 100) {
    errors.push('Title must be between 1 and 100 characters.');
  }
  if (!input.caption.trim() || input.caption.trim().length > 600) {
    errors.push('Caption must be between 1 and 600 characters.');
  }
  if (!isValidImageUrl(input.image)) {
    errors.push('Image must be a valid https://, http://, or / asset path.');
  }
  if (input.stylingNotes.length > 600) {
    errors.push('Styling notes must be under 600 characters.');
  }
  if (input.location.length > 80) {
    errors.push('Location must be under 80 characters.');
  }
  if (input.linkedProductIds.length > 8) {
    errors.push('You can link at most 8 products per look.');
  }
  return { valid: errors.length === 0, errors };
}

export function validateSiteSettingsInput(input: {
  brandName: string;
  slogan: string;
  heroHeadline: string;
  heroSubcopy: string;
  heroImage: string;
  announcementText: string;
  aboutHeading: string;
  aboutBody: string;
  whatsappNumber: string;
  instagramHandle: string;
  supportEmail: string;
  locationText: string;
}): ValidationResult {
  const errors: string[] = [];
  if (!input.brandName.trim() || input.brandName.length > 60) {
    errors.push('Brand name must be between 1 and 60 characters.');
  }
  if (!input.slogan.trim() || input.slogan.length > 120) {
    errors.push('Slogan must be between 1 and 120 characters.');
  }
  if (!input.heroHeadline.trim() || input.heroHeadline.length > 120) {
    errors.push('Hero headline must be between 1 and 120 characters.');
  }
  if (!input.heroSubcopy.trim() || input.heroSubcopy.length > 400) {
    errors.push('Hero description must be between 1 and 400 characters.');
  }
  if (!isValidImageUrl(input.heroImage)) {
    errors.push('Hero image must be a valid https://, http://, or / asset path.');
  }
  if (!input.announcementText.trim() || input.announcementText.length > 220) {
    errors.push('Announcement text must be between 1 and 220 characters.');
  }
  if (!input.aboutHeading.trim() || input.aboutHeading.length > 120) {
    errors.push('About heading must be between 1 and 120 characters.');
  }
  if (!input.aboutBody.trim() || input.aboutBody.length > 2000) {
    errors.push('About text must be between 1 and 2000 characters.');
  }
  const digits = normalizeWhatsAppDigits(input.whatsappNumber);
  if (digits.length < 7 || digits.length > 18) {
    errors.push('Enter a valid WhatsApp phone number including country code.');
  }
  if (!input.instagramHandle.trim() || input.instagramHandle.length > 60) {
    errors.push('Instagram handle must be between 1 and 60 characters.');
  }
  if (!input.supportEmail.includes('@') || input.supportEmail.length > 120) {
    errors.push('Enter a valid support email address.');
  }
  if (!input.locationText.trim() || input.locationText.length > 120) {
    errors.push('Location text must be between 1 and 120 characters.');
  }
  return { valid: errors.length === 0, errors };
}

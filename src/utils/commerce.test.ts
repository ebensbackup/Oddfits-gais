import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCartOrderMessage,
  buildProductOrderMessage,
  buildWhatsAppUrl,
  calculateCartCount,
  calculateCartSubtotal,
  filterAndSortProducts,
  formatNaira,
  getDirectImageLinkHint,
  getNonEmptyCollections,
  normalizeWhatsAppDigits,
  parsePriceInput,
  slugify,
  validateProductInput,
  validateSiteSettingsInput,
} from './commerce';
import type { CartItem, Collection, Product } from '../types/store';

test('formatNaira formats whole Naira amounts with symbol and separators', () => {
  assert.equal(formatNaira(45000), '₦45,000');
  assert.equal(formatNaira(0), '₦0');
  assert.equal(formatNaira(-100), '₦0');
});

test('normalizeWhatsAppDigits handles Nigerian local and international formats', () => {
  assert.equal(normalizeWhatsAppDigits('+234 814 659 3655'), '2348146593655');
  assert.equal(normalizeWhatsAppDigits('08146593655'), '2348146593655');
});

test('buildProductOrderMessage and URL encode complete order payload', () => {
  const msg = buildProductOrderMessage(
    { name: 'Acid Grid Oversized Tee', price: 38000 },
    'L',
    2,
    'Washed Black'
  );
  assert.match(msg, /Hello ODD\. FITS!/);
  assert.match(msg, /Product: Acid Grid Oversized Tee/);
  assert.match(msg, /Price: ₦38,000/);
  assert.match(msg, /Size: L/);
  assert.match(msg, /Colour: Washed Black/);
  assert.match(msg, /Quantity: 2/);
  assert.match(msg, /Total: ₦76,000/);

  const url = buildWhatsAppUrl('+234 814 659 3655', msg);
  assert.ok(url.startsWith('https://wa.me/2348146593655?text='));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('Acid Grid Oversized Tee'));
});

test('cart helpers calculate subtotal, item count, and multi-item WhatsApp checkout message', () => {
  const items: CartItem[] = [
    {
      key: 'p1__L__Black',
      productId: 'p1',
      name: 'Mono Block Tee',
      price: 35000,
      size: 'L',
      color: 'Black',
      quantity: 2,
      image: '/a.jpg',
      status: 'In Stock',
    },
    {
      key: 'p2__M__Cream',
      productId: 'p2',
      name: 'Heavyweight Fleece Hoodie',
      price: 78000,
      size: 'M',
      color: 'Cream',
      quantity: 1,
      image: '/b.jpg',
      status: 'Preorder',
    },
  ];
  assert.equal(calculateCartCount(items), 3);
  assert.equal(calculateCartSubtotal(items), 148000);
  const message = buildCartOrderMessage(items);
  assert.match(message, /Mono Block Tee/);
  assert.match(message, /Heavyweight Fleece Hoodie/);
  assert.match(message, /Subtotal: ₦148,000/);
});

const mockProducts: Product[] = [
  {
    id: 'p1',
    name: 'Monolith Graphic Tee',
    slug: 'monolith-graphic-tee',
    description: '280gsm drop shoulder cotton tee.',
    price: 38000,
    category: 'Graphic Tees',
    collectionIds: ['graphic-tees', 'new-arrivals'],
    sizes: ['M', 'L'],
    colors: ['Washed Black'],
    status: 'In Stock',
    images: ['/src/assets/images/test.jpg'],
    featured: true,
  },
  {
    id: 'p2',
    name: 'ODDLY Revolution Hoodie',
    slug: 'oddly-revolution-hoodie',
    description: 'Heavyweight dark brown pullover hoodie.',
    price: 68000,
    category: 'Hoodies',
    collectionIds: ['hoodies'],
    sizes: ['M', 'L', 'XL'],
    colors: ['Espresso Brown'],
    status: 'Limited Run',
    images: ['/src/assets/images/hoodie.jpg'],
    featured: false,
  },
];

const mockCollections: Collection[] = [
  {
    id: 'new-arrivals',
    name: 'New Arrivals',
    slug: 'new-arrivals',
    description: 'Latest drop.',
    bannerImage: '/a.jpg',
    featured: true,
    sortOrder: 1,
  },
  {
    id: 'empty-drop',
    name: 'Empty Drop',
    slug: 'empty-drop',
    description: 'No assigned items yet.',
    bannerImage: '/b.jpg',
    featured: true,
    sortOrder: 2,
  },
  {
    id: 'hoodies',
    name: 'Hoodies',
    slug: 'hoodies',
    description: 'Heavyweight fleece.',
    bannerImage: '/c.jpg',
    featured: true,
    sortOrder: 3,
  },
];

test('getNonEmptyCollections hides collections without assigned products', () => {
  const result = getNonEmptyCollections(mockCollections, mockProducts);
  assert.deepEqual(
    result.map((c) => c.id),
    ['new-arrivals', 'hoodies']
  );
  assert.equal(result[0].productCount, 1);
});

test('filterAndSortProducts filters by search, category, collection and sorts by price', () => {
  assert.equal(filterAndSortProducts(mockProducts, { search: 'hoodie' }).length, 1);
  assert.equal(filterAndSortProducts(mockProducts, { category: 'Graphic Tees' }).length, 1);
  assert.equal(filterAndSortProducts(mockProducts, { collectionId: 'hoodies' })[0].id, 'p2');
  const desc = filterAndSortProducts(mockProducts, { sort: 'price-desc' });
  assert.equal(desc[0].id, 'p2');
  const asc = filterAndSortProducts(mockProducts, { sort: 'price-asc' });
  assert.equal(asc[0].id, 'p1');
});

test('slugify and validation enforce blueprint constraints', () => {
  assert.equal(slugify('ODD. FITS Drop #01!'), 'odd-fits-drop-01');
  const bad = validateProductInput({
    name: '',
    slug: 'BAD SLUG',
    description: 'x',
    price: -50,
    category: 'Unknown',
    collectionIds: [],
    sizes: [],
    colors: [],
    status: 'In Stock',
    images: ['ftp://bad'],
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.length >= 4);

  const validProduct = validateProductInput({
    name: 'Monolith Tee',
    slug: 'monolith-tee',
    description: 'Heavy cotton boxy tee.',
    price: 38000,
    category: 'Graphic Tees',
    collectionIds: ['graphic-tees'],
    sizes: ['M', 'L'],
    colors: ['Black'],
    status: 'In Stock',
    images: ['/src/assets/images/test.jpg'],
  });
  assert.equal(validProduct.valid, true);

  const validSettings = validateSiteSettingsInput({
    brandName: 'ODD. FITS',
    slogan: 'Wear Different. Stay Odd.',
    heroHeadline: 'Built Outside The Grid',
    heroSubcopy: 'Contemporary Nigerian streetwear engineered with oversized silhouettes.',
    heroImage: '/src/assets/images/hero.jpg',
    announcementText: 'Drop 04 live now — Order via WhatsApp.',
    aboutHeading: 'About ODD. FITS',
    aboutBody: 'We reject uniform dressing.',
    whatsappNumber: '+234 814 659 3655',
    instagramHandle: '@de_new_eben',
    supportEmail: 'orders@oddfits.ng',
    locationText: 'Jos, Nigeria',
  });
  assert.equal(validSettings.valid, true);
});

test('parsePriceInput handles commas, Naira symbol, whitespace, and empty input', () => {
  assert.equal(parsePriceInput('45000'), 45000);
  assert.equal(parsePriceInput('45,000'), 45000);
  assert.equal(parsePriceInput('₦ 68,500'), 68500);
  assert.ok(Number.isNaN(parsePriceInput('')));
  assert.ok(Number.isNaN(parsePriceInput('   ')));
});

test('getDirectImageLinkHint flags viewer/drive links and allows direct image URLs', () => {
  assert.ok(getDirectImageLinkHint('https://ibb.co/abc123'));
  assert.ok(getDirectImageLinkHint('https://postimg.cc/xyz789'));
  assert.ok(getDirectImageLinkHint('https://drive.google.com/file/d/123/view'));
  assert.equal(getDirectImageLinkHint('https://i.ibb.co/abc123/tee.jpg'), null);
  assert.equal(getDirectImageLinkHint('https://i.postimg.cc/xyz789/cap.png'), null);
  assert.equal(getDirectImageLinkHint('/src/assets/images/test.jpg'), null);
});

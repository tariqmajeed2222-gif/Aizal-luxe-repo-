import { PrismaClient, Role, ProductStatus, OrderStatus, PaymentStatus, PaymentMethod, ShipmentStatus, DiscountType, CampaignStatus, ReturnStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const img = (n: number) => `/images/${IMAGES[n]}`;
const IMAGES = [
  '1469334031218-e382a71b716b.jpg',
  '1485968579580-b6d095142e6e.jpg',
  '1490481651871-ab68de25d43d.jpg',
  '1496747611176-843222e1e57c.jpg',
  '1509631179647-0177331693ae.jpg',
  '1515886657613-9f3515b0c78f.jpg',
  '1525507119028-ed4c629a60a3.jpg',
  '1529139574466-a303027c1d8b.jpg',
  '1539008835657-9e8e9680c956.jpg',
  '1539109136881-3be0616acf4b.jpg',
  '1551803091-e20673f15770.jpg',
  '1558769132-cb1aea458c5e.jpg',
  '1566174053879-31528523f8ae.jpg',
  '1568252542512-9fe8fe9c87bb.jpg',
  '1572804013309-59a88b7e92f1.jpg',
  '1581044777550-4cfa60707c03.jpg',
  '1583391733956-3750e0ff4e8b.jpg',
  '1585487000160-6ebcfceb0d03.jpg',
  '1591369822096-ffd140ec948f.jpg',
  '1594633312681-425c7b97ccd1.jpg',
  '1595777457583-95e059d581b8.jpg',
  '1610030469983-98e550d6193c.jpg',
  '1612336307429-8a898d10e223.jpg',
  '1617019114583-affb34d1b3cd.jpg',
];

const CATEGORIES = [
  { name: 'Bridal Couture', slug: 'bridal-couture', description: 'Hand-embroidered bridal ensembles crafted for the unforgettable.', image: img(8), sortOrder: 1 },
  { name: 'Formal Edit', slug: 'formal-edit', description: 'Sculpted silhouettes and luminous fabrics for every celebration.', image: img(16), sortOrder: 2 },
  { name: 'Luxury Pret', slug: 'luxury-pret', description: 'Elevated everyday pieces with an atelier finish.', image: img(19), sortOrder: 3 },
  { name: 'Festive Nights', slug: 'festive-nights', description: 'Statement sequins, jewel tones and evening glamour.', image: img(13), sortOrder: 4 },
  { name: 'Modern Muse', slug: 'modern-muse', description: 'Contemporary cuts for the effortlessly confident woman.', image: img(11), sortOrder: 5 },
];

const COLLECTIONS = [
  { name: 'The Noor Bridal Edit', slug: 'noor-bridal-edit', description: 'A luminous study in handwork and heirloom silhouettes.', image: img(8), isFeatured: true },
  { name: 'Sahar Formals', slug: 'sahar-formals', description: 'Fluid eveningwear in dusk-inspired hues.', image: img(16), isFeatured: true },
  { name: 'Signature Pret', slug: 'signature-pret', description: 'Refined separates designed for the everyday atelier wardrobe.', image: img(19), isFeatured: true },
];

type SeedProduct = {
  name: string; slug: string; sku: string; category: string; collection?: string; price: number; compareAt?: number; cost: number;
  image: number; images: number[]; short: string; description: string; fabric: string; color: string; colorHex: string;
  badge?: string; featured?: boolean; newArrival?: boolean; bestSeller?: boolean; stock: number; sizes?: string[];
};

const SIZES = ['XS', 'S', 'M', 'L', 'XL'];

const PRODUCTS: SeedProduct[] = [
  {
    name: 'Noor Hand-Embroidered Bridal Lehenga', slug: 'noor-hand-embroidered-bridal-lehenga', sku: 'AL-BR-001', category: 'bridal-couture', collection: 'noor-bridal-edit',
    price: 485000, compareAt: 545000, cost: 280000, image: 8, images: [8, 16, 21], badge: 'Atelier Icon', featured: true, bestSeller: true, stock: 8,
    short: 'A crimson bridal lehenga with zardozi, dabka and hand-cut sequin embroidery.',
    description: 'Our signature Noor lehenga is crafted over 420 hours by master karigars. A structured velvet bodice is paired with a voluminous raw-silk lehenga and an organza dupatta edged in hand-worked kiran. Every motif is embroidered by hand in zardozi, dabka and antique sequins.', fabric: 'Raw silk, velvet, organza', color: 'Crimson', colorHex: '#8B1E2D',
  },
  {
    name: 'Meher Ivory Wedding Gown', slug: 'meher-ivory-wedding-gown', sku: 'AL-BR-002', category: 'bridal-couture', collection: 'noor-bridal-edit',
    price: 365000, compareAt: 410000, cost: 210000, image: 16, images: [16, 21, 4], badge: 'New', featured: true, newArrival: true, stock: 6,
    short: 'An ivory tulle ball gown with a hand-beaded bodice and chapel train.',
    description: 'Meher is a modern heirloom. Layers of ivory tulle fall from a hand-beaded bodice into a dramatic chapel train, finished with mother-of-pearl and crystal embellishment. Designed for the bride who favors quiet opulence.', fabric: 'Silk tulle, organza lining', color: 'Ivory', colorHex: '#F3EFE6',
  },
  {
    name: 'Zahra Rose Gold Bridal Set', slug: 'zahra-rose-gold-bridal-set', sku: 'AL-BR-003', category: 'bridal-couture', collection: 'noor-bridal-edit',
    price: 420000, compareAt: 470000, cost: 250000, image: 9, images: [9, 8, 15], featured: true, bestSeller: true, stock: 5,
    short: 'Rose-gold tissue lehenga with resham and crystal work, complete with dupatta.',
    description: 'A luminous rose-gold tissue lehenga hand-embroidered in resham, crystal and tilla. The set includes a fitted blouse and a featherweight dupatta with a scalloped hand-finished border. An heirloom for the modern bride.', fabric: 'Tissue silk, net dupatta', color: 'Rose Gold', colorHex: '#B9827A',
  },
  {
    name: 'Sitara Midnight Velvet Lehenga', slug: 'sitara-midnight-velvet-lehenga', sku: 'AL-BR-004', category: 'bridal-couture', collection: 'noor-bridal-edit',
    price: 395000, cost: 235000, image: 15, images: [15, 11, 19], badge: 'Limited', stock: 4,
    short: 'Midnight velvet lehenga with celestial gold handwork and a sheer dupatta.',
    description: 'Deep midnight velvet is scattered with hand-worked gold stars and crescent motifs in zardozi. The lehenga has a soft A-line flare and is finished with a sheer organza dupatta dusted with micro-sequins.', fabric: 'Silk velvet, organza', color: 'Midnight Blue', colorHex: '#1C2440',
  },
  {
    name: 'Sahar Champagne Formal Dress', slug: 'sahar-champagne-formal-dress', sku: 'AL-FM-001', category: 'formal-edit', collection: 'sahar-formals',
    price: 89500, compareAt: 99000, cost: 48000, image: 6, images: [6, 19, 22], featured: true, bestSeller: true, stock: 18,
    short: 'A softly sculpted champagne gown with a draped cowl neckline.',
    description: 'Sahar is cut from liquid champagne satin with a fluid cowl neckline and a bias-cut skirt that moves beautifully. Hand-finished seams and a concealed back zip keep the silhouette refined.', fabric: 'Liquid satin', color: 'Champagne', colorHex: '#C9B79C',
  },
  {
    name: 'Aurora Blush Tulle Gown', slug: 'aurora-blush-tulle-gown', sku: 'AL-FM-002', category: 'formal-edit', collection: 'sahar-formals',
    price: 115000, compareAt: 128000, cost: 62000, image: 18, images: [18, 22, 16], badge: 'Best Seller', featured: true, newArrival: true, bestSeller: true, stock: 12,
    short: 'Blush tulle gown with a corseted bodice and scattered crystal florals.',
    description: 'Layers of blush tulle give Aurora a dreamlike volume while the corseted bodice creates a defined waist. Crystal-embroidered florals are placed by hand across the bodice and skirt.', fabric: 'Tulle, satin lining', color: 'Blush', colorHex: '#D8A7A2',
  },
  {
    name: 'Layla Emerald Evening Dress', slug: 'layla-emerald-evening-dress', sku: 'AL-FM-003', category: 'formal-edit', collection: 'sahar-formals',
    price: 78500, cost: 42000, image: 11, images: [11, 13, 15], stock: 15,
    short: 'Emerald satin dress with a plunging neckline and sculpted shoulder.',
    description: 'A clean, architectural evening dress in deep emerald satin. The sculpted shoulder and softly gathered waist make Layla an effortless choice for dinners and receptions.', fabric: 'Duchess satin', color: 'Emerald', colorHex: '#0F5B4A',
  },
  {
    name: 'Seraphine Ivory Formal Kaftan', slug: 'seraphine-ivory-formal-kaftan', sku: 'AL-FM-004', category: 'formal-edit', collection: 'sahar-formals',
    price: 68500, cost: 36000, image: 21, images: [21, 16, 4], newArrival: true, stock: 20,
    short: 'Fluid ivory kaftan with tonal thread work and pearl detailing.',
    description: 'Cut from featherweight crepe, Seraphine drapes with ease. Tonal thread work and tiny pearls trace the neckline and cuffs, making it an understated statement for intimate celebrations.', fabric: 'Crepe, organza dupatta', color: 'Ivory', colorHex: '#F3EFE6',
  },
  {
    name: 'Mira Plum Velvet Formal', slug: 'mira-plum-velvet-formal', sku: 'AL-FM-005', category: 'formal-edit',
    price: 92500, cost: 50000, image: 15, images: [15, 11, 8], stock: 10,
    short: 'Plum velvet column dress with an off-shoulder neckline and front slit.',
    description: 'A column dress in rich plum velvet with an off-shoulder neckline and a leg-lengthening front slit. Lined in silk for a smooth fit and finished with a concealed back zip.', fabric: 'Silk velvet', color: 'Plum', colorHex: '#5A1B3A',
  },
  {
    name: 'Inaya Chikankari Kurta Set', slug: 'inaya-chikankari-kurta-set', sku: 'AL-PR-001', category: 'luxury-pret', collection: 'signature-pret',
    price: 42500, compareAt: 48000, cost: 22000, image: 20, images: [20, 2, 14], badge: 'Atelier Favourite', featured: true, bestSeller: true, stock: 25,
    short: 'Hand-embroidered chikankari kurta with straight pants and organza dupatta.',
    description: 'Our Inaya set pairs a hand-embroidered chikankari kurta with tailored straight pants and a lightweight organza dupatta. Each piece is finished with delicate scalloped edging.', fabric: 'Cotton silk, organza', color: 'Dusty Rose', colorHex: '#B8848A',
  },
  {
    name: 'Sana Linen Co-ord Set', slug: 'sana-linen-co-ord-set', sku: 'AL-PR-002', category: 'luxury-pret', collection: 'signature-pret',
    price: 28500, compareAt: 32000, cost: 14000, image: 14, images: [14, 20, 3], newArrival: true, stock: 30,
    short: 'Relaxed linen shirt and wide-leg trousers in a soft denim blue.',
    description: 'An easy co-ord in washed linen with a relaxed shirt and wide-leg trousers. Designed for warm days and quiet luxury, with mother-of-pearl buttons and a tonal embroidered placket.', fabric: 'Washed linen', color: 'Denim Blue', colorHex: '#6B8CAE',
  },
  {
    name: 'Amal Ivory Silk Shirt', slug: 'amal-ivory-silk-shirt', sku: 'AL-PR-003', category: 'luxury-pret', collection: 'signature-pret',
    price: 24500, cost: 12500, image: 2, images: [2, 3, 14], bestSeller: true, stock: 35,
    short: 'Bias-cut ivory silk shirt with a fluid collar and French cuffs.',
    description: 'A wardrobe cornerstone cut on the bias from pure ivory silk. The fluid collar, French cuffs and covered buttons elevate a simple silhouette into a refined everyday piece.', fabric: 'Pure silk', color: 'Ivory', colorHex: '#F3EFE6',
  },
  {
    name: 'Rhea Embroidered Tunic', slug: 'rhea-embroidered-tunic', sku: 'AL-PR-004', category: 'luxury-pret',
    price: 31500, cost: 16500, image: 3, images: [3, 20, 2], stock: 22,
    short: 'Lightweight tunic with tonal thread embroidery at the neckline and cuffs.',
    description: 'Rhea is an everyday tunic in soft cotton-silk, elevated with tonal thread embroidery at the neckline and cuffs. Wear it with trousers for work or denim on weekends.', fabric: 'Cotton silk', color: 'Sand', colorHex: '#D5C4AE',
  },
  {
    name: 'Vera Cream Tailored Jumpsuit', slug: 'vera-cream-tailored-jumpsuit', sku: 'AL-PR-005', category: 'luxury-pret',
    price: 36500, cost: 19000, image: 10, images: [10, 14, 22], newArrival: true, stock: 16,
    short: 'Cream wide-leg jumpsuit with a belted waist and halter neckline.',
    description: 'A modern take on occasion dressing, Vera features a halter neckline, open back and wide-leg trousers. The self-tie belt defines the waist and can be styled to your preferred fit.', fabric: 'Crepe', color: 'Cream', colorHex: '#EFE4D3',
  },
  {
    name: 'Noor Ruby Sequinned Lehenga', slug: 'noor-ruby-sequinned-lehenga', sku: 'AL-FN-001', category: 'festive-nights', collection: 'noor-bridal-edit',
    price: 185000, compareAt: 210000, cost: 100000, image: 8, images: [8, 9, 13], badge: 'Festive Pick', featured: true, bestSeller: true, stock: 9,
    short: 'Ruby-red lehenga with all-over hand sequinning and a net dupatta.',
    description: 'Made for the brightest celebrations, this ruby lehenga is hand-sequinned from waist to hem. A fitted blouse and net dupatta with a sequinned border complete the ensemble.', fabric: 'Net, raw silk lining', color: 'Ruby', colorHex: '#A61C2E',
  },
  {
    name: 'Celeste Navy Sequin Gown', slug: 'celeste-navy-sequin-gown', sku: 'AL-FN-002', category: 'festive-nights',
    price: 145000, compareAt: 165000, cost: 78000, image: 13, images: [13, 15, 11], newArrival: true, stock: 11,
    short: 'Navy floor-length gown with a hand-sequinned bodice and thigh slit.',
    description: 'Celeste pairs a hand-sequinned bodice with a flowing navy skirt. The high slit and low back add modern drama, while the satin lining keeps the fit comfortable.', fabric: 'Stretch satin, sequin mesh', color: 'Navy', colorHex: '#16233D',
  },
  {
    name: 'Ember Rust Sharara Set', slug: 'ember-rust-sharara-set', sku: 'AL-FN-003', category: 'festive-nights',
    price: 76500, cost: 41000, image: 19, images: [19, 20, 14], stock: 17,
    short: 'Rust silk sharara with a hand-worked short kurta and organza dupatta.',
    description: 'A festive silhouette in warm rust silk. The flared sharara is paired with a hand-embroidered short kurta and a matching organza dupatta, ideal for mehndis and family gatherings.', fabric: 'Silk, organza', color: 'Rust', colorHex: '#A5522D',
  },
  {
    name: 'Aisha Coral Lehenga Set', slug: 'aisha-coral-lehenga-set', sku: 'AL-FN-004', category: 'festive-nights',
    price: 125000, compareAt: 139000, cost: 68000, image: 9, images: [9, 8, 16], stock: 12,
    short: 'Coral lehenga with delicate zari florals and a scalloped dupatta.',
    description: 'Aisha is a softer take on festive dressing. Coral net is hand-embroidered with delicate zari florals and paired with a satin blouse and scalloped dupatta.', fabric: 'Net, satin', color: 'Coral', colorHex: '#D9705C',
  },
  {
    name: 'Nadia Black Sequin Saree', slug: 'nadia-black-sequin-saree', sku: 'AL-FN-005', category: 'festive-nights',
    price: 58500, cost: 31000, image: 23, images: [23, 13, 11], newArrival: true, stock: 14,
    short: 'Pre-draped black saree with tonal sequin work and a statement blouse.',
    description: 'A contemporary saree for the woman who loves ease. Pre-draped in fluid georgette and hand-sequinned in tonal black, it comes with a structured blouse for a modern, fuss-free drape.', fabric: 'Georgette, sequin work', color: 'Black', colorHex: '#111111',
  },
  {
    name: 'Muse Lavender Corset Dress', slug: 'muse-lavender-corset-dress', sku: 'AL-MM-001', category: 'modern-muse',
    price: 44500, cost: 23000, image: 11, images: [11, 22, 5], featured: true, newArrival: true, stock: 19,
    short: 'Lilac satin corset dress with a sculpted bodice and midi hem.',
    description: 'A fresh silhouette for the season. The Muse midi features a fully boned corset bodice and a bias-cut satin skirt that skims the body. Adjustable straps ensure a tailored fit.', fabric: 'Duchess satin', color: 'Lilac', colorHex: '#B9A6D6',
  },
  {
    name: 'Elara Blush Tailored Blazer Dress', slug: 'elara-blush-tailored-blazer-dress', sku: 'AL-MM-002', category: 'modern-muse',
    price: 49500, cost: 26000, image: 22, images: [22, 10, 18], stock: 14,
    short: 'Blush blazer dress with peak lapels and a double-breasted finish.',
    description: 'Sharp tailoring meets feminine ease. Elara is a double-breasted blazer dress with peak lapels, a nipped waist and a mid-thigh hem. Wear it alone or layered over a slip.', fabric: 'Wool blend crepe', color: 'Blush', colorHex: '#D8A7A2',
  },
  {
    name: 'Sienna Sunset Slip Dress', slug: 'sienna-sunset-slip-dress', sku: 'AL-MM-003', category: 'modern-muse',
    price: 34500, compareAt: 39000, cost: 17500, image: 5, images: [5, 12, 10], newArrival: true, stock: 21,
    short: 'Terracotta satin slip dress with a cowl neck and lace-trimmed hem.',
    description: 'Cut on the bias in warm terracotta satin, Sienna is an effortless slip dress with a soft cowl neck and delicate lace trim at the hem. Layer it under knitwear or wear alone for evenings.', fabric: 'Satin', color: 'Terracotta', colorHex: '#C46A3F',
  },
  {
    name: 'Isla Off-Shoulder Midi Dress', slug: 'isla-off-shoulder-midi-dress', sku: 'AL-MM-004', category: 'modern-muse',
    price: 41500, cost: 22000, image: 12, images: [12, 22, 5], stock: 17,
    short: 'Off-shoulder satin midi with a ruched bodice and side slit.',
    description: 'Isla is designed to flatter. The ruched bodice and off-shoulder neckline frame the collarbone while the midi-length skirt with side slit keeps the look modern.', fabric: 'Satin', color: 'Dusty Mauve', colorHex: '#A17B86',
  },
  {
    name: 'Noor Signature Organza Dupatta', slug: 'noor-signature-organza-dupatta', sku: 'AL-AC-001', category: 'luxury-pret', collection: 'signature-pret',
    price: 16500, cost: 8000, image: 21, images: [21, 3, 2], stock: 40,
    short: 'Sheer organza dupatta with hand-finished scalloped edges.',
    description: 'A versatile finishing piece. Sheer silk organza is edged with hand-worked scallops and finished with a delicate pearl trim. Pair with any of our pret or festive ensembles.', fabric: 'Silk organza', color: 'Ivory', colorHex: '#F3EFE6', sizes: ['One Size'],
  },
];

async function main() {
  console.log('Clearing existing data...');
  const tables = ['AuditLog', 'Setting', 'Subscriber', 'Campaign', 'BlogPost', 'Banner', 'Page', 'Coupon', 'Review', 'ReturnRequest', 'ShipmentEvent', 'Shipment', 'Payment', 'OrderStatusHistory', 'OrderItem', 'Order', 'CartItem', 'Cart', 'InventoryMovement', 'Inventory', 'ProductVariant', 'ProductImage', 'Product', 'Collection', 'Category', 'Address', 'User'];
  for (const t of tables) {
    await prisma.$executeRawUnsafe(`TRUNCATE TABLE "${t}" CASCADE`);
  }

  const hash = await bcrypt.hash('Admin@123', 10);
  const custHash = await bcrypt.hash('Customer@123', 10);

  const admin = await prisma.user.create({ data: { email: 'admin@aizalluxe.com', passwordHash: hash, firstName: 'Aiza', lastName: 'Malik', phone: '+92 300 0000001', role: Role.ADMIN } });
  const staff = await prisma.user.create({ data: { email: 'staff@aizalluxe.com', passwordHash: hash, firstName: 'Hira', lastName: 'Khan', phone: '+92 300 0000002', role: Role.STAFF } });

  const customers = [];
  const custData = [
    ['ayesha@example.com', 'Ayesha', 'Raza', '+92 321 1234567', 'Lahore'],
    ['fatima@example.com', 'Fatima', 'Ali', '+92 333 2345678', 'Karachi'],
    ['zainab@example.com', 'Zainab', 'Sheikh', '+92 345 3456789', 'Islamabad'],
    ['maham@example.com', 'Maham', 'Tariq', '+92 300 4567890', 'Lahore'],
    ['sara@example.com', 'Sara', 'Ahmed', '+92 312 5678901', 'Dubai'],
  ];
  for (const [email, firstName, lastName, phone, city] of custData) {
    const u = await prisma.user.create({
      data: {
        email, passwordHash: custHash, firstName, lastName, phone, role: Role.CUSTOMER,
        addresses: { create: { fullName: `${firstName} ${lastName}`, phone, line1: 'House 12, Street 4, DHA Phase 5', city, state: city === 'Karachi' ? 'Sindh' : city === 'Islamabad' ? 'Islamabad Capital Territory' : 'Punjab', postalCode: city === 'Karachi' ? '75500' : city === 'Islamabad' ? '44000' : '54000', country: city === 'Dubai' ? 'United Arab Emirates' : 'Pakistan', isDefault: true } },
      },
    });
    customers.push(u);
  }

  console.log('Creating categories and collections...');
  const catMap: Record<string, string> = {};
  for (const c of CATEGORIES) {
    const created = await prisma.category.create({ data: c });
    catMap[c.slug] = created.id;
  }
  const colMap: Record<string, string> = {};
  for (const c of COLLECTIONS) {
    const created = await prisma.collection.create({ data: c });
    colMap[c.slug] = created.id;
  }

  console.log('Creating products...');
  const productIds: string[] = [];
  const variantIds: { id: string; productId: string; size: string; sku: string; price: number; name: string; image: string }[] = [];
  for (const p of PRODUCTS) {
    const sizes = p.sizes || SIZES;
    const product = await prisma.product.create({
      data: {
        name: p.name, slug: p.slug, sku: p.sku, description: p.description, shortDescription: p.short,
        fabric: p.fabric, careInstructions: 'Dry clean only. Store in a cool, dry place away from direct sunlight.',
        price: p.price, compareAtPrice: p.compareAt ?? null, costPrice: p.cost,
        categoryId: catMap[p.category], collectionId: p.collection ? colMap[p.collection] : null,
        status: ProductStatus.ACTIVE, isFeatured: !!p.featured, isNewArrival: !!p.newArrival, isBestSeller: !!p.bestSeller,
        badge: p.badge ?? null, color: p.color, colorHex: p.colorHex,
        images: { create: p.images.map((idx, i) => ({ url: img(idx), alt: `${p.name} view ${i + 1}`, sortOrder: i })) },
        variants: { create: sizes.map((s, i) => ({ size: s, sku: `${p.sku}-${s.replace(/\s+/g, '').toUpperCase()}`, price: p.price })) },
        inventory: { create: { quantity: p.stock, reorderLevel: 5, location: 'Main Warehouse', movements: { create: { type: 'INITIAL_STOCK', quantity: p.stock, note: 'Opening stock' } } } },
      },
      include: { variants: true },
    });
    productIds.push(product.id);
    for (const v of product.variants) {
      variantIds.push({ id: v.id, productId: product.id, size: v.size, sku: v.sku, price: p.price, name: p.name, image: img(p.image) });
    }
  }

  console.log('Creating CMS, marketing and coupons...');
  await prisma.banner.createMany({
    data: [
      { eyebrow: 'The Bridal Atelier · 2026', title: 'A bridal story,\nwritten by hand.', subtitle: 'Heirloom craftsmanship meets contemporary couture. Discover the Noor Bridal Edit, made to be remembered.', ctaLabel: 'Explore Bridal Couture', ctaUrl: '/shop?category=bridal-couture', image: img(8), placement: 'hero', sortOrder: 1 },
      { eyebrow: 'New Arrivals', title: 'Quiet luxury,\nfor every day.', subtitle: 'Fluid silks, hand-finished details and effortless silhouettes. Meet the Signature Pret collection.', ctaLabel: 'Shop New Arrivals', ctaUrl: '/shop?sort=newest', image: img(19), placement: 'hero', sortOrder: 2 },
      { eyebrow: 'Festive Season', title: 'Dressed for\nthe golden hour.', subtitle: 'Luminous eveningwear for the celebrations you will remember forever.', ctaLabel: 'Discover Festive Nights', ctaUrl: '/shop?category=festive-nights', image: img(13), placement: 'hero', sortOrder: 3 },
    ],
  });

  await prisma.page.createMany({
    data: [
      { title: 'Our Story', slug: 'our-story', metaTitle: 'Our Story | Aizal Luxe', metaDescription: 'Discover the house of Aizal Luxe — a modern South Asian atelier built on handcraft, patience and quiet luxury.', content: '<p>Aizal Luxe began with a simple belief: that clothing should carry meaning. Founded in Lahore, our atelier brings together master karigars and a new generation of designers to create pieces that feel both timeless and entirely now.</p><h2>Craft as a language</h2><p>Every Aizal Luxe piece begins by hand. Our artisans work in zardozi, resham, dabka and chikankari — techniques passed down through generations and reinterpreted for the modern wardrobe.</p><h2>Designed to be kept</h2><p>We make fewer things, more carefully. Limited runs, considered fabrics and finishes that reward a second look. These are pieces made to be worn, loved and passed on.</p>' },
      { title: 'Craftsmanship', slug: 'craftsmanship', metaTitle: 'Craftsmanship | Aizal Luxe', metaDescription: 'From hand-drawn sketches to final fitting — explore how every Aizal Luxe piece is made.', content: '<p>Each Aizal Luxe creation passes through the hands of at least seven artisans. From the first hand-drawn sketch to the final hand-stitched hem, our process is deliberately slow.</p><h2>Hand embroidery</h2><p>Our karigars work with zardozi, dabka, resham and hand-cut sequins. A single bridal lehenga can take over 400 hours.</p><h2>Fabric first</h2><p>We source pure silks, velvets, organza and hand-loomed cottons from trusted mills, testing each for drape and longevity before it enters the atelier.</p>' },
      { title: 'Shipping & Delivery', slug: 'shipping-delivery', metaTitle: 'Shipping & Delivery | Aizal Luxe', metaDescription: 'Nationwide and international shipping information for Aizal Luxe orders.', content: '<p><strong>Pakistan:</strong> Complimentary express shipping on orders over PKR 15,000. Standard delivery takes 3–5 working days; bridal pieces are delivered in 10–14 days with a dedicated concierge.</p><p><strong>International:</strong> We ship worldwide via DHL Express. Delivery takes 5–9 working days. Duties and taxes may apply on arrival.</p><p>Every order is hand-wrapped in signature Aizal Luxe packaging.</p>' },
      { title: 'Returns & Exchanges', slug: 'returns-exchanges', metaTitle: 'Returns & Exchanges | Aizal Luxe', metaDescription: 'Our 7-day returns and exchange policy for ready-to-wear pieces.', content: '<p>Ready-to-wear pieces may be returned or exchanged within 7 days of delivery, provided they are unworn with all tags attached. Bridal couture and custom-made pieces are final sale.</p><p>To start a return, sign in to your account and open the order, or contact our client care team at care@aizalluxe.com.</p>' },
      { title: 'Privacy Policy', slug: 'privacy-policy', metaTitle: 'Privacy Policy | Aizal Luxe', metaDescription: 'How Aizal Luxe collects and protects your personal information.', content: '<p>We collect only the information needed to process your order and improve your experience — your name, contact details, delivery address and order history. We never sell your data.</p><p>Payments are processed by PCI-compliant partners. You can request access to or deletion of your data at any time by writing to care@aizalluxe.com.</p>' },
      { title: 'Terms of Service', slug: 'terms-of-service', metaTitle: 'Terms of Service | Aizal Luxe', metaDescription: 'Terms governing the use of aizalluxe.com and purchases made through it.', content: '<p>By using this website you agree to these terms. All prices are in PKR and include applicable taxes. Product colours are represented as accurately as possible, though slight variation may occur between screens.</p><p>All content, imagery and designs on this site are the intellectual property of Aizal Luxe.</p>' },
      { title: 'Contact', slug: 'contact', metaTitle: 'Contact | Aizal Luxe', metaDescription: 'Speak with an Aizal Luxe client advisor.', content: '<p><strong>Client Care:</strong> care@aizalluxe.com · +92 42 111 000 222</p><p><strong>Hours:</strong> Monday–Saturday, 10am–7pm PKT</p><p><strong>Atelier:</strong> 18 Gulberg Boulevard, Lahore, Pakistan</p><p>For bridal appointments, our stylists are available in person and virtually.</p>' },
    ],
  });

  await prisma.blogPost.createMany({
    data: [
      { title: 'The Art of Zardozi: A 400-Year Legacy', slug: 'art-of-zardozi', excerpt: 'Inside the Lahore ateliers where our karigars keep a centuries-old craft alive.', image: img(8), content: '<p>Zardozi — literally “gold work” — arrived in the subcontinent with the Mughal courts. Today, our karigars still stretch fabric over wooden frames and embroider by hand, one stitch at a time.</p><p>Metallic thread, dabka, sequins and beads are layered to create motifs with depth and movement. A single panel can take weeks.</p>' },
      { title: 'How to Choose Your Bridal Silhouette', slug: 'choosing-bridal-silhouette', excerpt: 'Lehenga, gown or gharara? Our stylists share a simple framework for finding your perfect shape.', image: img(16), content: '<p>Start with the venue and the light. A ball gown catches candlelight beautifully in a banquet hall; a lighter lehenga moves with ease through a daytime nikkah.</p><p>Next, consider the neckline and dupatta drape. Our stylists offer virtual and in-person appointments to help you decide.</p>' },
      { title: 'The Quiet Luxury Edit: Five Pieces to Own', slug: 'quiet-luxury-edit', excerpt: 'Elevated essentials that carry the Aizal Luxe atelier touch into every day.', image: img(19), content: '<p>Quiet luxury is less about logos and more about the way a fabric feels when you put it on. Begin with a bias-cut silk shirt, add a wide-leg trouser, and finish with a hand-embroidered dupatta.</p>' },
    ],
  });

  await prisma.coupon.createMany({
    data: [
      { code: 'WELCOME10', description: '10% off your first order', type: DiscountType.PERCENTAGE, value: 10, minOrderValue: 15000, maxDiscount: 20000, isActive: true },
      { code: 'LUXE5000', description: 'PKR 5,000 off orders above PKR 50,000', type: DiscountType.FIXED, value: 5000, minOrderValue: 50000, isActive: true },
      { code: 'FREESHIP', description: 'Complimentary shipping on any order', type: DiscountType.FREE_SHIPPING, value: 0, isActive: true },
    ],
  });

  await prisma.subscriber.createMany({ data: [{ email: 'ayesha@example.com' }, { email: 'fatima@example.com' }, { email: 'maham@example.com' }] });

  await prisma.campaign.createMany({
    data: [
      { name: 'Noor Bridal Edit Launch', subject: 'The Noor Bridal Edit has arrived', content: '<p>Discover heirloom bridal pieces, made by hand in our Lahore atelier.</p>', segment: 'ALL_CUSTOMERS', status: CampaignStatus.SENT, sentAt: new Date(Date.now() - 12 * 86400000), recipients: 1280, opens: 642, clicks: 188 },
      { name: 'Winter Festive Preview', subject: 'First look: Festive Nights', content: '<p>Luminous eveningwear for the season ahead. Preview the collection before it launches.</p>', segment: 'VIP_CUSTOMERS', status: CampaignStatus.SCHEDULED, scheduledAt: new Date(Date.now() + 4 * 86400000), recipients: 0 },
      { name: 'Abandoned Cart Reminder', subject: 'Your Aizal Luxe selection is waiting', content: '<p>We have saved your pieces for you. Complete your order with complimentary shipping.</p>', segment: 'ABANDONED_CARTS', status: CampaignStatus.DRAFT, recipients: 0 },
    ],
  });

  await prisma.setting.createMany({
    data: [
      { key: 'store_name', value: 'Aizal Luxe' },
      { key: 'support_email', value: 'care@aizalluxe.com' },
      { key: 'support_phone', value: '+92 42 111 000 222' },
      { key: 'currency', value: 'PKR' },
      { key: 'free_shipping_threshold', value: '15000' },
      { key: 'shipping_flat_rate', value: '1200' },
      { key: 'tax_rate', value: '0' },
      { key: 'announcement', value: 'Complimentary express shipping on orders over PKR 15,000' },
      { key: 'instagram_url', value: 'https://instagram.com' },
      { key: 'whatsapp_number', value: '+9242111000222' },
    ],
  });

  console.log('Creating sample orders and reviews...');
  const orderDefs = [
    { idx: 0, status: OrderStatus.DELIVERED, pay: PaymentStatus.PAID, method: PaymentMethod.CARD, days: 18, items: [[0, 'M', 1], [12, 'S', 1]] },
    { idx: 1, status: OrderStatus.SHIPPED, pay: PaymentStatus.PAID, method: PaymentMethod.CARD, days: 3, items: [[5, 'M', 1], [10, 'M', 1]] },
    { idx: 2, status: OrderStatus.PROCESSING, pay: PaymentStatus.PAID, method: PaymentMethod.CARD, days: 1, items: [[1, 'S', 1]] },
    { idx: 3, status: OrderStatus.PENDING, pay: PaymentStatus.PENDING, method: PaymentMethod.COD, days: 0, items: [[15, 'M', 1], [20, 'S', 1]] },
    { idx: 4, status: OrderStatus.DELIVERED, pay: PaymentStatus.PAID, method: PaymentMethod.CARD, days: 32, items: [[6, 'L', 1]] },
    { idx: 1, status: OrderStatus.CANCELLED, pay: PaymentStatus.REFUNDED, method: PaymentMethod.CARD, days: 9, items: [[18, 'M', 1]] },
    { idx: 0, status: OrderStatus.RETURNED, pay: PaymentStatus.REFUNDED, method: PaymentMethod.CARD, days: 24, items: [[11, 'S', 1]] },
  ];
  let orderSeq = 1000;
  for (const od of orderDefs) {
    const cust = customers[od.idx];
    const address = await prisma.address.findFirst({ where: { userId: cust.id } });
    const created = new Date(Date.now() - od.days * 86400000);
    let subtotal = 0;
    const itemsData = od.items.map(([pi, size, qty]) => {
      const p = PRODUCTS[pi];
      const v = variantIds.find((x) => x.productId === productIds[pi] && x.size === size)!;
      const total = p.price * qty;
      subtotal += total;
      return { productId: productIds[pi], variantId: v.id, name: p.name, sku: v.sku, size, image: img(p.image), unitPrice: p.price, quantity: qty, totalPrice: total };
    });
    const shippingTotal = subtotal >= 15000 ? 0 : 1200;
    const grandTotal = subtotal + shippingTotal;
    orderSeq++;
    const orderNumber = `AL-${new Date().getFullYear()}-${orderSeq}`;
    const tracking = `ALX${Date.now().toString().slice(-6)}${orderSeq}`;
    const hasShipment = [OrderStatus.SHIPPED, OrderStatus.DELIVERED, OrderStatus.RETURNED].includes(od.status);
    const order = await prisma.order.create({
      data: {
        orderNumber, userId: cust.id, status: od.status, paymentStatus: od.pay, paymentMethod: od.method,
        subtotal, discountTotal: 0, shippingTotal, taxTotal: 0, grandTotal,
        shippingAddress: `${address!.fullName}\n${address!.line1}\n${address!.city}, ${address!.state} ${address!.postalCode}\n${address!.country}\n${address!.phone}`,
        shippingAddressId: address!.id, createdAt: created, updatedAt: created,
        items: { create: itemsData },
        statusHistory: { create: [{ status: OrderStatus.PENDING, note: 'Order placed', createdAt: created }, { status: od.status, note: `Status updated to ${od.status.toLowerCase()}`, createdAt: new Date(created.getTime() + 86400000) }] },
        payment: { create: { method: od.method, status: od.pay, amount: grandTotal, provider: od.method === PaymentMethod.COD ? 'cash' : 'mock', transactionId: od.pay === PaymentStatus.PENDING ? null : `TXN-${orderSeq}`, cardLast4: od.method === PaymentMethod.CARD ? '4242' : null, paidAt: od.pay === PaymentStatus.PAID || od.pay === PaymentStatus.REFUNDED ? created : null, refundedAmount: od.pay === PaymentStatus.REFUNDED ? grandTotal : 0 } },
        ...(hasShipment ? { shipment: { create: { trackingNumber: tracking, carrier: 'Aizal Express', status: od.status === OrderStatus.DELIVERED || od.status === OrderStatus.RETURNED ? ShipmentStatus.DELIVERED : ShipmentStatus.IN_TRANSIT, estimatedDelivery: new Date(created.getTime() + 5 * 86400000), deliveredAt: od.status === OrderStatus.DELIVERED || od.status === OrderStatus.RETURNED ? new Date(created.getTime() + 4 * 86400000) : null, events: { create: [{ status: 'PACKED', location: 'Lahore Atelier', note: 'Order packed with care', createdAt: created }, { status: 'IN_TRANSIT', location: 'Lahore Hub', note: 'Departed origin facility', createdAt: new Date(created.getTime() + 86400000) }, ...(od.status === OrderStatus.DELIVERED || od.status === OrderStatus.RETURNED ? [{ status: 'DELIVERED', location: address!.city, note: 'Delivered to recipient', createdAt: new Date(created.getTime() + 4 * 86400000) }] : [])] } } } } : {}),
      },
    });
    if (od.status === OrderStatus.RETURNED) {
      await prisma.returnRequest.create({ data: { returnNumber: `RET-${orderSeq}`, orderId: order.id, userId: cust.id, reason: 'Size does not fit', description: 'The kurta is slightly loose, requesting a return.', status: ReturnStatus.REFUNDED, refundAmount: grandTotal, resolvedAt: new Date(), createdAt: new Date(created.getTime() + 6 * 86400000) } });
    }
    if (od.idx === 1 && od.status === OrderStatus.SHIPPED) {
      await prisma.returnRequest.create({ data: { returnNumber: `RET-${orderSeq + 1}`, orderId: order.id, userId: cust.id, reason: 'Changed my mind', description: 'Would like to return the Sana co-ord set.', status: ReturnStatus.REQUESTED, createdAt: new Date() } });
    }
  }

  const reviewData = [
    [0, 0, 5, 'Beyond anything I imagined', 'I wore this for my nikkah and received compliments all night. The handwork is extraordinary — you can feel the care in every stitch.'],
    [4, 1, 5, 'The perfect formal gown', 'The satin is so luxurious and the cowl neck sits beautifully. True to size and delivered in two days.'],
    [9, 0, 5, 'My new favourite set', 'The chikankari is so delicate and the fabric is breathable. I have already ordered it in another colour.'],
    [5, 2, 5, 'Dreamy and well made', 'The corset gives such a lovely shape and the blush colour is even prettier in person.'],
    [10, 1, 4, 'Beautiful linen co-ord', 'Great quality and very comfortable for summer. Trousers run slightly long for me but easy to hem.'],
    [18, 2, 5, 'So flattering', 'The corset bodice is so well structured. Wore it to a birthday dinner and felt amazing.'],
    [11, 0, 5, 'The silk is unreal', 'Perfect weight, perfect drape. Worth every rupee.'],
    [14, 4, 4, 'Statement piece', 'The sequin work is gorgeous. Heavy but comfortable — definitely a head-turner.'],
  ];
  for (const [pi, ci, rating, title, body] of reviewData) {
    await prisma.review.create({ data: { productId: productIds[pi], userId: customers[ci].id, rating, title, body, createdAt: new Date(Date.now() - (pi + 2) * 86400000) } });
  }

  await prisma.auditLog.create({ data: { userId: admin.id, action: 'SEED_DATABASE', entity: 'System', metadata: JSON.stringify({ products: PRODUCTS.length, customers: customers.length }) } });

  console.log('Seed complete:', { categories: CATEGORIES.length, products: PRODUCTS.length, orders: orderDefs.length, users: 2 + customers.length });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());

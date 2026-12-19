import { Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Public, Roles } from '../common/auth.guard';
import { CurrentUser } from '../common/user.decorator';

const productInclude = {
  images: { orderBy: { sortOrder: 'asc' as const } },
  variants: { where: { isActive: true }, orderBy: { size: 'asc' as const } },
  inventory: true,
  category: true,
  collection: true,
  _count: { select: { reviews: true } },
};

@Controller()
export class CatalogController {
  constructor(private prisma: PrismaService) {}

  @Public()
  @Get('health')
  health() {
    return { status: 'ok', service: 'aizal-luxe-api', timestamp: new Date().toISOString() };
  }

  @Public()
  @Get('products')
  async products(@Query() q: any) {
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(48, Math.max(1, Number(q.limit) || 12));
    const where: any = { status: 'ACTIVE' };
    if (q.category) where.category = { slug: q.category };
    if (q.collection) where.collection = { slug: q.collection };
    if (q.featured === 'true') where.isFeatured = true;
    if (q.newArrival === 'true') where.isNewArrival = true;
    if (q.bestSeller === 'true') where.isBestSeller = true;
    if (q.search) where.OR = [
      { name: { contains: q.search, mode: 'insensitive' } },
      { description: { contains: q.search, mode: 'insensitive' } },
      { shortDescription: { contains: q.search, mode: 'insensitive' } },
      { sku: { contains: q.search, mode: 'insensitive' } },
    ];
    if (q.minPrice || q.maxPrice) where.price = { ...(q.minPrice ? { gte: Number(q.minPrice) } : {}), ...(q.maxPrice ? { lte: Number(q.maxPrice) } : {}) };
    if (q.color) where.color = { equals: q.color, mode: 'insensitive' };
    if (q.size) where.variants = { some: { size: q.size, isActive: true } };
    const orderBy: any = q.sort === 'price_asc' ? { price: 'asc' } : q.sort === 'price_desc' ? { price: 'desc' } : q.sort === 'name' ? { name: 'asc' } : q.sort === 'popular' ? { reviews: { _count: 'desc' } } : { createdAt: 'desc' };
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({ where, include: productInclude, orderBy, skip: (page - 1) * limit, take: limit }),
      this.prisma.product.count({ where }),
    ]);
    return { data: items, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  @Public()
  @Get('products/filters')
  async filters() {
    const [colors, categories, collections] = await Promise.all([
      this.prisma.product.findMany({ where: { status: 'ACTIVE', color: { not: null } }, select: { color: true, colorHex: true }, distinct: ['color'] }),
      this.prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
      this.prisma.collection.findMany({ orderBy: { name: 'asc' } }),
    ]);
    return { colors, categories, collections };
  }

  @Public()
  @Get('products/:slug')
  async product(@Param('slug') slug: string) {
    const product = await this.prisma.product.findFirst({
      where: { OR: [{ slug }, { id: slug }], status: 'ACTIVE' },
      include: { ...productInclude, reviews: { where: { isApproved: true }, include: { user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    const related = await this.prisma.product.findMany({ where: { status: 'ACTIVE', categoryId: product.categoryId, id: { not: product.id } }, include: productInclude, take: 4 });
    return { data: { ...product, related } };
  }

  @Public()
  @Get('categories')
  categories() { return this.prisma.category.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: { where: { status: 'ACTIVE' } } } } } }); }

  @Public()
  @Get('categories/:slug')
  async category(@Param('slug') slug: string) {
    const c = await this.prisma.category.findUnique({ where: { slug } });
    if (!c) throw new NotFoundException('Category not found');
    return c;
  }

  @Public()
  @Get('collections')
  collections() { return this.prisma.collection.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: { where: { status: 'ACTIVE' } } } } } }); }

  @Public()
  @Get('collections/:slug')
  async collection(@Param('slug') slug: string) {
    const c = await this.prisma.collection.findUnique({ where: { slug } });
    if (!c) throw new NotFoundException('Collection not found');
    return c;
  }

  @Post('products/:id/reviews')
  async addReview(@Param('id') id: string, @CurrentUser() user: any, @Body() body: any) {
    if (!body.rating || body.rating < 1 || body.rating > 5) throw new BadRequestException('Rating must be between 1 and 5');
    if (!body.title || !body.body) throw new BadRequestException('Title and review are required');
    const existing = await this.prisma.review.findUnique({ where: { productId_userId: { productId: id, userId: user.sub } } });
    if (existing) throw new BadRequestException('You have already reviewed this product');
    return this.prisma.review.create({ data: { productId: id, userId: user.sub, rating: Number(body.rating), title: body.title, body: body.body }, include: { user: { select: { firstName: true, lastName: true } } } });
  }

  @Get('addresses')
  addresses(@CurrentUser() user: any) { return this.prisma.address.findMany({ where: { userId: user.sub }, orderBy: { isDefault: 'desc' } }); }

  @Post('addresses')
  async createAddress(@CurrentUser() user: any, @Body() body: any) {
    if (!body.fullName || !body.phone || !body.line1 || !body.city) throw new BadRequestException('Please complete all required address fields');
    if (body.isDefault) await this.prisma.address.updateMany({ where: { userId: user.sub }, data: { isDefault: false } });
    return this.prisma.address.create({ data: { userId: user.sub, label: body.label || 'Home', fullName: body.fullName, phone: body.phone, line1: body.line1, line2: body.line2 || null, city: body.city, state: body.state || '', postalCode: body.postalCode || '', country: body.country || 'Pakistan', isDefault: !!body.isDefault } });
  }

  @Patch('addresses/:id')
  async updateAddress(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const addr = await this.prisma.address.findFirst({ where: { id, userId: user.sub } });
    if (!addr) throw new NotFoundException('Address not found');
    if (body.isDefault) await this.prisma.address.updateMany({ where: { userId: user.sub }, data: { isDefault: false } });
    const data: any = {};
    for (const k of ['label', 'fullName', 'phone', 'line1', 'line2', 'city', 'state', 'postalCode', 'country', 'isDefault']) if (body[k] !== undefined) data[k] = body[k];
    return this.prisma.address.update({ where: { id }, data });
  }

  @Delete('addresses/:id')
  async deleteAddress(@CurrentUser() user: any, @Param('id') id: string) {
    const addr = await this.prisma.address.findFirst({ where: { id, userId: user.sub } });
    if (!addr) throw new NotFoundException('Address not found');
    await this.prisma.address.delete({ where: { id } });
    return { success: true };
  }

  @Public()
  @Get('banners')
  banners() { return this.prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }); }

  @Public()
  @Get('socials')
  async socials() {
    const rows = await this.prisma.setting.findMany({ where: { key: { in: ['social_accounts', 'instagram_url', 'facebook_url', 'pinterest_url'] } } });
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    if (map.social_accounts) {
      try {
        const list = JSON.parse(map.social_accounts);
        if (Array.isArray(list)) return list
          .filter((s: any) => s && typeof s.platform === 'string' && typeof s.url === 'string' && s.url.trim() && s.isActive !== false)
          .map((s: any) => ({ platform: s.platform, url: s.url.trim() }));
      } catch { /* fall through to legacy keys */ }
    }
    const legacy = [['instagram', map.instagram_url], ['facebook', map.facebook_url], ['pinterest', map.pinterest_url]] as const;
    return legacy.filter(([, url]) => url && url.trim()).map(([platform, url]) => ({ platform, url: url!.trim() }));
  }

  @Public()
  @Get('pages/:slug')
  async page(@Param('slug') slug: string) {
    const p = await this.prisma.page.findFirst({ where: { slug, isPublished: true } });
    if (!p) throw new NotFoundException('Page not found');
    return p;
  }

  @Public()
  @Get('blog')
  blog() { return this.prisma.blogPost.findMany({ where: { isPublished: true }, orderBy: { publishedAt: 'desc' } }); }

  @Public()
  @Get('blog/:slug')
  async post(@Param('slug') slug: string) {
    const p = await this.prisma.blogPost.findFirst({ where: { slug, isPublished: true } });
    if (!p) throw new NotFoundException('Post not found');
    return p;
  }

  @Public()
  @Post('newsletter')
  async newsletter(@Body() body: any) {
    const email = (body.email || '').toLowerCase().trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) throw new BadRequestException('Please enter a valid email address');
    await this.prisma.subscriber.upsert({ where: { email }, update: { isActive: true }, create: { email } });
    return { success: true, message: 'Welcome to the Aizal Luxe circle.' };
  }

  @Public()
  @Post('coupons/validate')
  async validateCoupon(@Body() body: any) {
    const code = (body.code || '').toUpperCase().trim();
    const subtotal = Number(body.subtotal) || 0;
    const coupon = await this.prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) throw new BadRequestException('This code is not valid');
    const now = new Date();
    if (coupon.startsAt && coupon.startsAt > now) throw new BadRequestException('This code is not active yet');
    if (coupon.expiresAt && coupon.expiresAt < now) throw new BadRequestException('This code has expired');
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new BadRequestException('This code has reached its usage limit');
    if (coupon.minOrderValue && subtotal < Number(coupon.minOrderValue)) throw new BadRequestException(`Minimum order value for this code is PKR ${Number(coupon.minOrderValue).toLocaleString()}`);
    let discount = 0;
    let freeShipping = false;
    if (coupon.type === 'PERCENTAGE') discount = Math.round((subtotal * Number(coupon.value)) / 100);
    else if (coupon.type === 'FIXED') discount = Number(coupon.value);
    else if (coupon.type === 'FREE_SHIPPING') freeShipping = true;
    if (coupon.maxDiscount) discount = Math.min(discount, Number(coupon.maxDiscount));
    discount = Math.min(discount, subtotal);
    return { valid: true, code: coupon.code, description: coupon.description, discount, freeShipping, type: coupon.type, value: Number(coupon.value) };
  }
}

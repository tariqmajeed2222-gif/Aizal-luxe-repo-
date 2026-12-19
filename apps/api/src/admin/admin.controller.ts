import { Body, Controller, Delete, Get, Param, Patch, Post, Query, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Roles } from '../common/auth.guard';
import { CurrentUser } from '../common/user.decorator';

@Controller('admin')
@Roles('ADMIN', 'STAFF')
export class AdminController {
  constructor(private prisma: PrismaService) {}

  private async log(userId: string, action: string, entity: string, entityId?: string, metadata?: any) {
    await this.prisma.auditLog.create({ data: { userId, action, entity, entityId: entityId || null, metadata: metadata ? JSON.stringify(metadata) : null } }).catch(() => {});
  }

  @Get('dashboard')
  async dashboard() {
    const [revenueAgg, orderCount, customerCount, productCount, pendingOrders, lowStock, recentOrders, topProducts, statusBreakdown, monthly] = await Promise.all([
      this.prisma.order.aggregate({ _sum: { grandTotal: true }, where: { status: { notIn: ['CANCELLED', 'REFUNDED'] } } }),
      this.prisma.order.count(),
      this.prisma.user.count({ where: { role: 'CUSTOMER' } }),
      this.prisma.product.count({ where: { status: 'ACTIVE' } }),
      this.prisma.order.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] } } }),
      this.prisma.inventory.findMany({ where: { quantity: { lte: 10 } }, include: { product: { select: { id: true, name: true, sku: true, images: { take: 1 } } } }, orderBy: { quantity: 'asc' }, take: 8 }),
      this.prisma.order.findMany({ include: { items: true, user: { select: { firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' }, take: 6 }),
      this.prisma.orderItem.groupBy({ by: ['productId'], _sum: { quantity: true, totalPrice: true }, orderBy: { _sum: { totalPrice: 'desc' } }, take: 5 }),
      this.prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.$queryRaw<any[]>`SELECT TO_CHAR("createdAt", 'Mon') AS month, TO_CHAR("createdAt", 'YYYY-MM') AS ym, SUM("grandTotal")::float AS revenue, COUNT(*)::int AS orders FROM "Order" WHERE status NOT IN ('CANCELLED','REFUNDED') GROUP BY ym, month ORDER BY ym ASC LIMIT 12`,
    ]);
    const productDetails = await this.prisma.product.findMany({ where: { id: { in: topProducts.map((t) => t.productId) } }, select: { id: true, name: true, images: { take: 1 }, price: true } });
    const recentReturns = await this.prisma.returnRequest.findMany({ include: { order: { select: { orderNumber: true } }, user: { select: { firstName: true, lastName: true } } }, orderBy: { createdAt: 'desc' }, take: 5 });
    return {
      revenue: Number(revenueAgg._sum.grandTotal || 0), orderCount, customerCount, productCount, pendingOrders,
      avgOrderValue: orderCount ? Math.round(Number(revenueAgg._sum.grandTotal || 0) / orderCount) : 0,
      lowStock, recentOrders, recentReturns,
      topProducts: topProducts.map((t) => ({ ...productDetails.find((p) => p.id === t.productId), sold: t._sum.quantity, revenue: Number(t._sum.totalPrice) })),
      statusBreakdown: statusBreakdown.map((s) => ({ status: s.status, count: s._count._all })),
      monthly: monthly.map((m) => ({ month: m.month, ym: m.ym, revenue: Number(m.revenue), orders: Number(m.orders) })),
    };
  }

  @Get('products')
  async products(@Query() q: any) {
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(q.limit) || 20));
    const where: any = {};
    if (q.status) where.status = q.status;
    if (q.categoryId) where.categoryId = q.categoryId;
    if (q.search) where.OR = [{ name: { contains: q.search, mode: 'insensitive' } }, { sku: { contains: q.search, mode: 'insensitive' } }];
    if (q.lowStock === 'true') where.inventory = { quantity: { lte: 10 } };
    const [items, total] = await Promise.all([
      this.prisma.product.findMany({ where, include: { images: { orderBy: { sortOrder: 'asc' } }, variants: true, inventory: true, category: true, collection: true }, orderBy: { updatedAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.product.count({ where }),
    ]);
    return { data: items, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  @Get('products/:id')
  async product(@Param('id') id: string) {
    const p = await this.prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: 'asc' } }, variants: true, inventory: { include: { movements: { orderBy: { createdAt: 'desc' }, take: 20 } } }, category: true, collection: true } });
    if (!p) throw new NotFoundException('Product not found');
    return p;
  }

  @Post('products')
  async createProduct(@CurrentUser() user: any, @Body() body: any) {
    if (!body.name || !body.sku || !body.price || !body.categoryId) throw new BadRequestException('Name, SKU, price and category are required');
    const slug = (body.slug || body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const images: string[] = Array.isArray(body.images) && body.images.length ? body.images : ['/images/1539109136881-3be0616acf4b.jpg'];
    const sizes: string[] = Array.isArray(body.sizes) && body.sizes.length ? body.sizes : ['XS', 'S', 'M', 'L', 'XL'];
    const product = await this.prisma.product.create({
      data: {
        name: body.name, slug, sku: body.sku, description: body.description || body.shortDescription || '', shortDescription: body.shortDescription || body.description?.slice(0, 140) || '',
        fabric: body.fabric || null, careInstructions: body.careInstructions || null, price: Number(body.price), compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
        costPrice: body.costPrice ? Number(body.costPrice) : null, categoryId: body.categoryId, collectionId: body.collectionId || null,
        status: body.status || 'ACTIVE', isFeatured: !!body.isFeatured, isNewArrival: !!body.isNewArrival, isBestSeller: !!body.isBestSeller,
        badge: body.badge || null, color: body.color || null, colorHex: body.colorHex || null,
        images: { create: images.map((url, i) => ({ url, alt: body.name, sortOrder: i })) },
        variants: { create: sizes.map((size) => ({ size, sku: `${body.sku}-${size.replace(/\s+/g, '').toUpperCase()}`, price: Number(body.price) })) },
        inventory: { create: { quantity: Number(body.stock ?? 0), reorderLevel: Number(body.reorderLevel ?? 5), movements: { create: { type: 'INITIAL_STOCK', quantity: Number(body.stock ?? 0), note: 'Product created' } } } },
      },
      include: { images: true, variants: true, inventory: true },
    });
    await this.log(user.sub, 'CREATE', 'Product', product.id, { name: product.name });
    return product;
  }

  @Patch('products/:id')
  async updateProduct(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const existing = await this.prisma.product.findUnique({ where: { id }, include: { variants: true } });
    if (!existing) throw new NotFoundException('Product not found');
    const data: any = {};
    for (const k of ['name', 'sku', 'description', 'shortDescription', 'fabric', 'careInstructions', 'categoryId', 'collectionId', 'status', 'badge', 'color', 'colorHex']) if (body[k] !== undefined) data[k] = body[k];
    for (const k of ['price', 'compareAtPrice', 'costPrice']) if (body[k] !== undefined) data[k] = body[k] === null || body[k] === '' ? null : Number(body[k]);
    for (const k of ['isFeatured', 'isNewArrival', 'isBestSeller']) if (body[k] !== undefined) data[k] = !!body[k];
    if (body.slug) data.slug = String(body.slug).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if (body.images) {
      await this.prisma.productImage.deleteMany({ where: { productId: id } });
      await this.prisma.productImage.createMany({ data: (body.images as string[]).map((url, i) => ({ productId: id, url, alt: body.name || existing.name, sortOrder: i })) });
    }
    if (body.sizes && Array.isArray(body.sizes)) {
      const wanted = new Set(body.sizes.map((s: string) => s.toUpperCase()));
      for (const v of existing.variants) {
        const shouldBeActive = wanted.has(v.size.toUpperCase());
        if (v.isActive !== shouldBeActive) await this.prisma.productVariant.update({ where: { id: v.id }, data: { isActive: shouldBeActive } });
        wanted.delete(v.size.toUpperCase());
      }
      for (const size of Array.from(wanted) as string[]) await this.prisma.productVariant.create({ data: { productId: id, size, sku: `${body.sku || existing.sku}-${size.replace(/\s+/g, '')}` } }).catch(() => {});
    }
    if (body.stock !== undefined) {
      const inv = await this.prisma.inventory.findUnique({ where: { productId: id } });
      const newStock = Number(body.stock);
      if (inv) await this.prisma.inventory.update({ where: { productId: id }, data: { quantity: newStock, movements: { create: { type: 'ADJUSTMENT', quantity: newStock - inv.quantity, note: 'Manual adjustment' } } } });
    }
    const product = await this.prisma.product.update({ where: { id }, data, include: { images: true, variants: true, inventory: true, category: true } });
    await this.log(user.sub, 'UPDATE', 'Product', id, { name: product.name });
    return product;
  }

  @Delete('products/:id')
  async deleteProduct(@CurrentUser() user: any, @Param('id') id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found');
    const orderItems = await this.prisma.orderItem.count({ where: { productId: id } });
    if (orderItems > 0) {
      await this.prisma.product.update({ where: { id }, data: { status: 'ARCHIVED' } });
      await this.log(user.sub, 'ARCHIVE', 'Product', id, { name: existing.name });
      return { success: true, archived: true };
    }
    await this.prisma.product.delete({ where: { id } });
    await this.log(user.sub, 'DELETE', 'Product', id, { name: existing.name });
    return { success: true };
  }

  @Get('categories')
  categories() { return this.prisma.category.findMany({ orderBy: { sortOrder: 'asc' }, include: { _count: { select: { products: true } } } }); }

  @Post('categories')
  async createCategory(@CurrentUser() user: any, @Body() body: any) {
    if (!body.name) throw new BadRequestException('Category name is required');
    const slug = (body.slug || body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const c = await this.prisma.category.create({ data: { name: body.name, slug, description: body.description || null, image: body.image || null, sortOrder: Number(body.sortOrder || 0), isActive: body.isActive !== false } });
    await this.log(user.sub, 'CREATE', 'Category', c.id, { name: c.name });
    return c;
  }

  @Patch('categories/:id')
  async updateCategory(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['name', 'slug', 'description', 'image', 'isActive']) if (body[k] !== undefined) data[k] = body[k];
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder);
    const c = await this.prisma.category.update({ where: { id }, data });
    await this.log(user.sub, 'UPDATE', 'Category', id, { name: c.name });
    return c;
  }

  @Delete('categories/:id')
  async deleteCategory(@CurrentUser() user: any, @Param('id') id: string) {
    const count = await this.prisma.product.count({ where: { categoryId: id } });
    if (count > 0) throw new BadRequestException('Move products to another category before deleting this one');
    await this.prisma.category.delete({ where: { id } });
    await this.log(user.sub, 'DELETE', 'Category', id);
    return { success: true };
  }

  @Get('collections')
  collections() { return this.prisma.collection.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } }); }

  @Post('collections')
  async createCollection(@CurrentUser() user: any, @Body() body: any) {
    if (!body.name) throw new BadRequestException('Collection name is required');
    const slug = (body.slug || body.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return this.prisma.collection.create({ data: { name: body.name, slug, description: body.description || null, image: body.image || null, isFeatured: !!body.isFeatured } });
  }

  @Delete('collections/:id')
  async deleteCollection(@CurrentUser() user: any, @Param('id') id: string) {
    await this.prisma.product.updateMany({ where: { collectionId: id }, data: { collectionId: null } });
    await this.prisma.collection.delete({ where: { id } });
    await this.log(user.sub, 'DELETE', 'Collection', id);
    return { success: true };
  }

  @Get('inventory')
  async inventory(@Query() q: any) {
    const where: any = {};
    if (q.lowStock === 'true') where.quantity = { lte: 10 };
    if (q.search) where.product = { OR: [{ name: { contains: q.search, mode: 'insensitive' } }, { sku: { contains: q.search, mode: 'insensitive' } }] };
    const items = await this.prisma.inventory.findMany({ where, include: { product: { select: { id: true, name: true, sku: true, price: true, images: { take: 1 }, category: { select: { name: true } } } }, movements: { orderBy: { createdAt: 'desc' }, take: 5 } }, orderBy: { quantity: 'asc' } });
    const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
    const stockValue = items.reduce((s, i) => s + i.quantity * Number(i.product.price), 0);
    return { data: items, summary: { skus: items.length, totalUnits, stockValue, lowStock: items.filter((i) => i.quantity <= i.reorderLevel).length, outOfStock: items.filter((i) => i.quantity === 0).length } };
  }

  @Patch('inventory/:productId')
  async adjustInventory(@CurrentUser() user: any, @Param('productId') productId: string, @Body() body: any) {
    const inv = await this.prisma.inventory.findUnique({ where: { productId } });
    if (!inv) throw new NotFoundException('Inventory record not found');
    const quantity = Number(body.quantity);
    if (Number.isNaN(quantity) || quantity < 0) throw new BadRequestException('Quantity must be zero or greater');
    const diff = quantity - inv.quantity;
    const updated = await this.prisma.inventory.update({
      where: { productId },
      data: { quantity, ...(body.reorderLevel !== undefined ? { reorderLevel: Number(body.reorderLevel) } : {}), ...(body.location ? { location: body.location } : {}), movements: { create: { type: body.type || 'ADJUSTMENT', quantity: diff, note: body.note || 'Stock adjustment' } } },
      include: { product: { select: { name: true } } },
    });
    await this.log(user.sub, 'ADJUST', 'Inventory', productId, { from: inv.quantity, to: quantity, note: body.note });
    return updated;
  }

  @Get('customers')
  async customers(@Query() q: any) {
    const where: any = { role: 'CUSTOMER' };
    if (q.search) where.OR = [{ email: { contains: q.search, mode: 'insensitive' } }, { firstName: { contains: q.search, mode: 'insensitive' } }, { lastName: { contains: q.search, mode: 'insensitive' } }];
    const customers = await this.prisma.user.findMany({ where, include: { _count: { select: { orders: true } }, orders: { select: { grandTotal: true, status: true } }, addresses: true }, orderBy: { createdAt: 'desc' } });
    return customers.map((c) => ({ ...c, totalSpent: c.orders.filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status)).reduce((s, o) => s + Number(o.grandTotal), 0), orderCount: c._count.orders }));
  }

  @Get('customers/:id')
  async customer(@Param('id') id: string) {
    const c = await this.prisma.user.findFirst({ where: { id, role: 'CUSTOMER' }, include: { addresses: true, orders: { include: { items: true }, orderBy: { createdAt: 'desc' } }, returnRequests: true } });
    if (!c) throw new NotFoundException('Customer not found');
    const { passwordHash, ...safe } = c;
    return { ...safe, totalSpent: c.orders.filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status)).reduce((s, o) => s + Number(o.grandTotal), 0) };
  }

  @Patch('customers/:id')
  async updateCustomer(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['firstName', 'lastName', 'phone', 'isActive']) if (body[k] !== undefined) data[k] = body[k];
    const c = await this.prisma.user.update({ where: { id }, data });
    const { passwordHash, ...safe } = c;
    await this.log(user.sub, 'UPDATE', 'Customer', id, data);
    return safe;
  }

  @Get('orders')
  async orders(@Query() q: any) {
    const page = Math.max(1, Number(q.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(q.limit) || 20));
    const where: any = {};
    if (q.status) where.status = q.status;
    if (q.paymentStatus) where.paymentStatus = q.paymentStatus;
    if (q.search) where.OR = [{ orderNumber: { contains: q.search, mode: 'insensitive' } }, { guestEmail: { contains: q.search, mode: 'insensitive' } }, { user: { email: { contains: q.search, mode: 'insensitive' } } }, { user: { firstName: { contains: q.search, mode: 'insensitive' } } }];
    const [items, total] = await Promise.all([
      this.prisma.order.findMany({ where, include: { items: true, payment: true, shipment: { include: { events: true } }, returnRequests: true, user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true } }, statusHistory: { orderBy: { createdAt: 'asc' } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
      this.prisma.order.count({ where }),
    ]);
    return { data: items, meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) } };
  }

  @Get('orders/:id')
  async order(@Param('id') id: string) {
    const order = await this.prisma.order.findFirst({ where: { OR: [{ id }, { orderNumber: id }] }, include: { items: true, payment: true, shipment: { include: { events: { orderBy: { createdAt: 'asc' } } } }, returnRequests: true, user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true } }, statusHistory: { orderBy: { createdAt: 'asc' } } } });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  @Patch('orders/:id/status')
  async updateOrderStatus(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Order not found');
    const allowed = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED', 'RETURNED', 'REFUNDED'];
    if (!allowed.includes(body.status)) throw new BadRequestException('Invalid order status');
    const data: any = { status: body.status };
    if (body.status === 'CANCELLED' && !['CANCELLED', 'REFUNDED'].includes(order.status)) {
      for (const item of await this.prisma.orderItem.findMany({ where: { orderId: id } })) {
        await this.prisma.inventory.update({ where: { productId: item.productId }, data: { quantity: { increment: item.quantity }, movements: { create: { type: 'RETURN', quantity: item.quantity, note: `Order ${order.orderNumber} cancelled` } } } }).catch(() => {});
      }
      if (order.paymentStatus === 'PAID') data.paymentStatus = 'REFUNDED';
    }
    if (body.status === 'DELIVERED') data.paymentStatus = order.paymentMethod === 'COD' ? 'PAID' : order.paymentStatus;
    if (body.adminNote !== undefined) data.adminNote = body.adminNote;
    const updated = await this.prisma.order.update({
      where: { id }, data,
      include: { items: true, payment: true, shipment: true, user: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
    });
    await this.prisma.orderStatusHistory.create({ data: { orderId: id, status: body.status, note: body.note || `Marked as ${body.status.toLowerCase()} by ${user.firstName}` } });
    if (body.status === 'DELIVERED' && updated.payment && updated.paymentMethod === 'COD') await this.prisma.payment.update({ where: { orderId: id }, data: { status: 'PAID', paidAt: new Date() } });
    await this.log(user.sub, 'STATUS_UPDATE', 'Order', id, { status: body.status });
    return updated;
  }

  @Patch('orders/:id/payment')
  async updatePayment(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const payment = await this.prisma.payment.findUnique({ where: { orderId: id } });
    if (!payment) throw new NotFoundException('Payment not found');
    const status = body.status;
    if (!['PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_REFUNDED'].includes(status)) throw new BadRequestException('Invalid payment status');
    const updated = await this.prisma.payment.update({ where: { orderId: id }, data: { status, paidAt: status === 'PAID' ? new Date() : payment.paidAt, refundedAmount: status === 'REFUNDED' ? payment.amount : payment.refundedAmount } });
    await this.prisma.order.update({ where: { id }, data: { paymentStatus: status, ...(status === 'REFUNDED' ? { status: 'REFUNDED' } : {}) } });
    await this.log(user.sub, 'PAYMENT_UPDATE', 'Order', id, { status });
    return updated;
  }

  @Post('orders/:id/shipment')
  async createShipment(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: { shipment: true } });
    if (!order) throw new NotFoundException('Order not found');
    if (order.shipment) throw new BadRequestException('A shipment already exists for this order');
    const trackingNumber = body.trackingNumber || `ALX${Date.now().toString().slice(-8)}`;
    const shipment = await this.prisma.shipment.create({
      data: { orderId: id, carrier: body.carrier || 'Aizal Express', trackingNumber, status: 'PACKED', estimatedDelivery: body.estimatedDelivery ? new Date(body.estimatedDelivery) : new Date(Date.now() + 4 * 86400000), events: { create: { status: 'PACKED', location: 'Lahore Atelier', note: 'Shipment created and packed' } } },
      include: { events: true },
    });
    await this.prisma.order.update({ where: { id }, data: { status: 'SHIPPED' } });
    await this.prisma.orderStatusHistory.create({ data: { orderId: id, status: 'SHIPPED', note: `Shipment created · ${trackingNumber}` } });
    await this.log(user.sub, 'CREATE', 'Shipment', shipment.id, { orderId: id, trackingNumber });
    return shipment;
  }

  @Patch('shipments/:id')
  async updateShipment(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const shipment = await this.prisma.shipment.findUnique({ where: { id }, include: { order: true } });
    if (!shipment) throw new NotFoundException('Shipment not found');
    const allowed = ['PENDING', 'PACKED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED', 'RETURNED'];
    if (!allowed.includes(body.status)) throw new BadRequestException('Invalid shipment status');
    const updated = await this.prisma.shipment.update({
      where: { id }, data: { status: body.status, ...(body.status === 'DELIVERED' ? { deliveredAt: new Date() } : {}), ...(body.trackingNumber ? { trackingNumber: body.trackingNumber } : {}), events: { create: { status: body.status, location: body.location || null, note: body.note || `Shipment marked ${body.status.toLowerCase()}` } } },
      include: { events: { orderBy: { createdAt: 'asc' } } },
    });
    if (body.status === 'DELIVERED') {
      await this.prisma.order.update({ where: { id: shipment.orderId }, data: { status: 'DELIVERED', paymentStatus: shipment.order.paymentMethod === 'COD' ? 'PAID' : shipment.order.paymentStatus } });
      await this.prisma.orderStatusHistory.create({ data: { orderId: shipment.orderId, status: 'DELIVERED', note: 'Delivered to customer' } });
      if (shipment.order.paymentMethod === 'COD') await this.prisma.payment.update({ where: { orderId: shipment.orderId }, data: { status: 'PAID', paidAt: new Date() } }).catch(() => {});
    } else if (body.status === 'IN_TRANSIT' || body.status === 'OUT_FOR_DELIVERY') {
      await this.prisma.order.update({ where: { id: shipment.orderId }, data: { status: 'SHIPPED' } });
    }
    await this.log(user.sub, 'UPDATE', 'Shipment', id, { status: body.status });
    return updated;
  }

  @Get('returns')
  returns() {
    return this.prisma.returnRequest.findMany({ include: { order: { select: { id: true, orderNumber: true, grandTotal: true, status: true } }, user: { select: { id: true, firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' } });
  }

  @Patch('returns/:id')
  async updateReturn(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const ret = await this.prisma.returnRequest.findUnique({ where: { id }, include: { order: true } });
    if (!ret) throw new NotFoundException('Return request not found');
    const allowed = ['REQUESTED', 'APPROVED', 'REJECTED', 'RECEIVED', 'REFUNDED', 'COMPLETED'];
    if (!allowed.includes(body.status)) throw new BadRequestException('Invalid return status');
    const data: any = { status: body.status, ...(body.adminNote !== undefined ? { adminNote: body.adminNote } : {}) };
    if (['REFUNDED', 'COMPLETED', 'REJECTED'].includes(body.status)) data.resolvedAt = new Date();
    if (body.status === 'REFUNDED' || body.status === 'COMPLETED') {
      data.refundAmount = ret.refundAmount ?? ret.order.grandTotal;
      await this.prisma.payment.update({ where: { orderId: ret.orderId }, data: { status: 'REFUNDED', refundedAmount: ret.order.grandTotal } }).catch(() => {});
      await this.prisma.order.update({ where: { id: ret.orderId }, data: { status: 'REFUNDED', paymentStatus: 'REFUNDED' } });
    }
    if (body.status === 'RECEIVED') {
      for (const item of await this.prisma.orderItem.findMany({ where: { orderId: ret.orderId } })) {
        await this.prisma.inventory.update({ where: { productId: item.productId }, data: { quantity: { increment: item.quantity }, movements: { create: { type: 'RETURN', quantity: item.quantity, note: `Return ${ret.returnNumber}` } } } }).catch(() => {});
      }
    }
    const updated = await this.prisma.returnRequest.update({ where: { id }, data, include: { order: true, user: { select: { firstName: true, lastName: true, email: true } } } });
    await this.log(user.sub, 'UPDATE', 'ReturnRequest', id, { status: body.status });
    return updated;
  }

  @Get('coupons')
  coupons() { return this.prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }); }

  @Post('coupons')
  async createCoupon(@CurrentUser() user: any, @Body() body: any) {
    if (!body.code || !body.type) throw new BadRequestException('Code and type are required');
    const c = await this.prisma.coupon.create({ data: { code: body.code.toUpperCase().trim(), description: body.description || null, type: body.type, value: Number(body.value || 0), minOrderValue: body.minOrderValue ? Number(body.minOrderValue) : null, maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null, usageLimit: body.usageLimit ? Number(body.usageLimit) : null, startsAt: body.startsAt ? new Date(body.startsAt) : null, expiresAt: body.expiresAt ? new Date(body.expiresAt) : null, isActive: body.isActive !== false } });
    await this.log(user.sub, 'CREATE', 'Coupon', c.id, { code: c.code });
    return c;
  }

  @Patch('coupons/:id')
  async updateCoupon(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['description', 'type', 'isActive']) if (body[k] !== undefined) data[k] = body[k];
    for (const k of ['value', 'minOrderValue', 'maxDiscount', 'usageLimit']) if (body[k] !== undefined) data[k] = body[k] === null || body[k] === '' ? null : Number(body[k]);
    for (const k of ['startsAt', 'expiresAt']) if (body[k] !== undefined) data[k] = body[k] ? new Date(body[k]) : null;
    return this.prisma.coupon.update({ where: { id }, data });
  }

  @Delete('coupons/:id')
  async deleteCoupon(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.coupon.delete({ where: { id } }); return { success: true }; }

  @Get('banners')
  banners() { return this.prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } }); }

  @Post('banners')
  async createBanner(@CurrentUser() user: any, @Body() body: any) {
    if (!body.title || !body.image) throw new BadRequestException('Title and image are required');
    return this.prisma.banner.create({ data: { title: body.title, subtitle: body.subtitle || null, eyebrow: body.eyebrow || null, ctaLabel: body.ctaLabel || null, ctaUrl: body.ctaUrl || null, image: body.image, placement: body.placement || 'hero', sortOrder: Number(body.sortOrder || 0), isActive: body.isActive !== false } });
  }

  @Patch('banners/:id')
  async updateBanner(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['title', 'subtitle', 'eyebrow', 'ctaLabel', 'ctaUrl', 'image', 'placement', 'isActive']) if (body[k] !== undefined) data[k] = body[k];
    if (body.sortOrder !== undefined) data.sortOrder = Number(body.sortOrder);
    return this.prisma.banner.update({ where: { id }, data });
  }

  @Delete('banners/:id')
  async deleteBanner(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.banner.delete({ where: { id } }); return { success: true }; }

  @Get('pages')
  pages() { return this.prisma.page.findMany({ orderBy: { title: 'asc' } }); }

  @Post('pages')
  async createPage(@CurrentUser() user: any, @Body() body: any) {
    if (!body.title || !body.slug || !body.content) throw new BadRequestException('Title, slug and content are required');
    return this.prisma.page.create({ data: { title: body.title, slug: body.slug, content: body.content, metaTitle: body.metaTitle || null, metaDescription: body.metaDescription || null, isPublished: body.isPublished !== false } });
  }

  @Patch('pages/:id')
  async updatePage(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['title', 'slug', 'content', 'metaTitle', 'metaDescription', 'isPublished']) if (body[k] !== undefined) data[k] = body[k];
    return this.prisma.page.update({ where: { id }, data });
  }

  @Delete('pages/:id')
  async deletePage(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.page.delete({ where: { id } }); return { success: true }; }

  @Get('blog')
  blog() { return this.prisma.blogPost.findMany({ orderBy: { createdAt: 'desc' } }); }

  @Post('blog')
  async createPost(@CurrentUser() user: any, @Body() body: any) {
    if (!body.title || !body.slug || !body.content) throw new BadRequestException('Title, slug and content are required');
    return this.prisma.blogPost.create({ data: { title: body.title, slug: body.slug, excerpt: body.excerpt || body.content.slice(0, 140), content: body.content, image: body.image || null, author: body.author || 'Aizal Luxe Atelier', isPublished: body.isPublished !== false } });
  }

  @Patch('blog/:id')
  async updatePost(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['title', 'slug', 'excerpt', 'content', 'image', 'author', 'isPublished']) if (body[k] !== undefined) data[k] = body[k];
    return this.prisma.blogPost.update({ where: { id }, data });
  }

  @Delete('blog/:id')
  async deletePost(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.blogPost.delete({ where: { id } }); return { success: true }; }

  @Get('campaigns')
  campaigns() { return this.prisma.campaign.findMany({ orderBy: { createdAt: 'desc' } }); }

  @Post('campaigns')
  async createCampaign(@CurrentUser() user: any, @Body() body: any) {
    if (!body.name || !body.subject || !body.content) throw new BadRequestException('Name, subject and content are required');
    return this.prisma.campaign.create({ data: { name: body.name, subject: body.subject, content: body.content, segment: body.segment || 'ALL_CUSTOMERS', status: body.status || 'DRAFT', scheduledAt: body.scheduledAt ? new Date(body.scheduledAt) : null } });
  }

  @Patch('campaigns/:id')
  async updateCampaign(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const data: any = {};
    for (const k of ['name', 'subject', 'content', 'segment', 'status']) if (body[k] !== undefined) data[k] = body[k];
    if (body.scheduledAt !== undefined) data.scheduledAt = body.scheduledAt ? new Date(body.scheduledAt) : null;
    if (body.status === 'ACTIVE') {
      const recipients = await this.prisma.subscriber.count({ where: { isActive: true } });
      data.recipients = recipients; data.sentAt = new Date();
    }
    return this.prisma.campaign.update({ where: { id }, data });
  }

  @Delete('campaigns/:id')
  async deleteCampaign(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.campaign.delete({ where: { id } }); return { success: true }; }

  @Get('subscribers')
  subscribers() { return this.prisma.subscriber.findMany({ orderBy: { createdAt: 'desc' } }); }

  @Delete('subscribers/:id')
  async deleteSubscriber(@CurrentUser() user: any, @Param('id') id: string) { await this.prisma.subscriber.delete({ where: { id } }); return { success: true }; }

  @Get('reports/sales')
  async salesReport(@Query() q: any) {
    const from = q.from ? new Date(q.from) : new Date(Date.now() - 30 * 86400000);
    const to = q.to ? new Date(q.to + 'T23:59:59') : new Date();
    const orders = await this.prisma.order.findMany({ where: { createdAt: { gte: from, lte: to } }, include: { items: true, payment: true } });
    const valid = orders.filter((o) => !['CANCELLED', 'REFUNDED'].includes(o.status));
    const grossRevenue = valid.reduce((s, o) => s + Number(o.grandTotal), 0);
    const discounts = valid.reduce((s, o) => s + Number(o.discountTotal), 0);
    const refunds = orders.filter((o) => o.paymentStatus === 'REFUNDED').reduce((s, o) => s + Number(o.grandTotal), 0);
    const cogs = await this.prisma.product.findMany({ select: { id: true, costPrice: true, category: { select: { name: true } } } });
    const costMap = Object.fromEntries(cogs.map((c) => [c.id, Number(c.costPrice || 0)]));
    const categoryMap = Object.fromEntries(cogs.map((c) => [c.id, c.category.name]));
    let totalCogs = 0;
    const itemSales: Record<string, { name: string; qty: number; revenue: number }> = {};
    const catSales: Record<string, number> = {};
    for (const o of valid) for (const i of o.items) {
      totalCogs += (costMap[i.productId] || 0) * i.quantity;
      itemSales[i.productId] = itemSales[i.productId] || { name: i.name, qty: 0, revenue: 0 };
      itemSales[i.productId].qty += i.quantity; itemSales[i.productId].revenue += Number(i.totalPrice);
      const cat = categoryMap[i.productId] || 'Other';
      catSales[cat] = (catSales[cat] || 0) + Number(i.totalPrice);
    }
    const byDay: Record<string, { date: string; revenue: number; orders: number }> = {};
    for (const o of valid) { const d = o.createdAt.toISOString().slice(0, 10); byDay[d] = byDay[d] || { date: d, revenue: 0, orders: 0 }; byDay[d].revenue += Number(o.grandTotal); byDay[d].orders++; }
    const byMethod: Record<string, { count: number; amount: number }> = {};
    for (const o of valid) { byMethod[o.paymentMethod] = byMethod[o.paymentMethod] || { count: 0, amount: 0 }; byMethod[o.paymentMethod].count++; byMethod[o.paymentMethod].amount += Number(o.grandTotal); }
    const byStatus: Record<string, number> = {};
    for (const o of orders) byStatus[o.status] = (byStatus[o.status] || 0) + 1;
    return {
      range: { from: from.toISOString(), to: to.toISOString() },
      summary: { grossRevenue, netRevenue: grossRevenue - refunds, discounts, refunds, totalCogs, grossProfit: grossRevenue - totalCogs, margin: grossRevenue ? Math.round(((grossRevenue - totalCogs) / grossRevenue) * 1000) / 10 : 0, orderCount: orders.length, validOrderCount: valid.length, avgOrderValue: valid.length ? Math.round(grossRevenue / valid.length) : 0 },
      daily: Object.values(byDay).sort((a, b) => a.date.localeCompare(b.date)),
      topProducts: Object.entries(itemSales).map(([id, v]) => ({ id, ...v })).sort((a, b) => b.revenue - a.revenue).slice(0, 10),
      byCategory: Object.entries(catSales).map(([name, revenue]) => ({ name, revenue })).sort((a, b) => b.revenue - a.revenue),
      byPaymentMethod: Object.entries(byMethod).map(([method, v]) => ({ method, ...v })),
      byStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
    };
  }

  @Get('reports/inventory')
  async inventoryReport() {
    const items = await this.prisma.inventory.findMany({ include: { product: { select: { name: true, sku: true, price: true, costPrice: true, category: { select: { name: true } } } } }, orderBy: { quantity: 'asc' } });
    const totalRetailValue = items.reduce((s, i) => s + i.quantity * Number(i.product.price), 0);
    const totalCostValue = items.reduce((s, i) => s + i.quantity * Number(i.product.costPrice || 0), 0);
    return { items: items.map((i) => ({ id: i.id, productId: i.productId, name: i.product.name, sku: i.product.sku, category: i.product.category.name, quantity: i.quantity, reorderLevel: i.reorderLevel, retailValue: i.quantity * Number(i.product.price), costValue: i.quantity * Number(i.product.costPrice || 0) })), summary: { skus: items.length, units: items.reduce((s, i) => s + i.quantity, 0), totalRetailValue, totalCostValue, potentialProfit: totalRetailValue - totalCostValue, lowStock: items.filter((i) => i.quantity > 0 && i.quantity <= i.reorderLevel).length, outOfStock: items.filter((i) => i.quantity === 0).length } };
  }

  @Get('audit-logs')
  auditLogs() { return this.prisma.auditLog.findMany({ include: { user: { select: { firstName: true, lastName: true, email: true } } }, orderBy: { createdAt: 'desc' }, take: 100 }); }

  @Get('settings')
  async settings() { const s = await this.prisma.setting.findMany(); return Object.fromEntries(s.map((x) => [x.key, x.value])); }

  @Patch('settings')
  async updateSettings(@CurrentUser() user: any, @Body() body: any) {
    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string' || typeof value === 'number') await this.prisma.setting.upsert({ where: { key }, update: { value: String(value) }, create: { key, value: String(value) } });
    }
    await this.log(user.sub, 'UPDATE', 'Settings');
    const s = await this.prisma.setting.findMany();
    return Object.fromEntries(s.map((x) => [x.key, x.value]));
  }
}

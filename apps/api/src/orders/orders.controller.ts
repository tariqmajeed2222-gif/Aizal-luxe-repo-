import { Body, Controller, Get, Param, Patch, Post, Req, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../common/auth.guard';
import { CurrentUser } from '../common/user.decorator';

const orderInclude = {
  items: true,
  payment: true,
  shipment: { include: { events: { orderBy: { createdAt: 'asc' as const } } } },
  returnRequests: true,
  statusHistory: { orderBy: { createdAt: 'asc' as const } },
  user: { select: { id: true, email: true, firstName: true, lastName: true, phone: true } },
};

@Controller('orders')
export class OrdersController {
  constructor(private prisma: PrismaService) {}

  private async resolveCart(req: any, user: any) {
    if (user?.sub) return this.prisma.cart.findUnique({ where: { userId: user.sub } });
    const sessionId = (req.headers['x-cart-session'] as string) || '';
    return sessionId ? this.prisma.cart.findUnique({ where: { sessionId } }) : null;
  }

  @Public()
  @Post('checkout')
  async checkout(@Req() req: any, @CurrentUser() user: any, @Body() body: any) {
    const { email, shippingAddress, paymentMethod = 'CARD', couponCode, items: directItems, shippingAddressId } = body || {};
    if (!['CARD', 'COD'].includes(paymentMethod)) throw new BadRequestException('Invalid payment method');
    let cartItems: any[] = [];
    let cartId: string | null = null;

    if (Array.isArray(directItems) && directItems.length) {
      cartItems = directItems;
    } else {
      const cart = await this.resolveCart(req, user);
      if (!cart) throw new BadRequestException('Your shopping bag is empty');
      cartId = cart.id;
      cartItems = await this.prisma.cartItem.findMany({ where: { cartId: cart.id }, include: { product: { include: { images: true, inventory: true } }, variant: true } });
    }
    if (!cartItems.length) throw new BadRequestException('Your shopping bag is empty');

    if (!user?.sub && !email) throw new BadRequestException('Email is required for guest checkout');
    if (!shippingAddress && !shippingAddressId) throw new BadRequestException('Please provide a shipping address');

    const resolvedItems: any[] = [];
    let subtotal = 0;
    for (const ci of cartItems) {
      const variant = await this.prisma.productVariant.findUnique({ where: { id: ci.variantId }, include: { product: { include: { images: { orderBy: { sortOrder: 'asc' } }, inventory: true } } } });
      if (!variant || !variant.isActive) throw new BadRequestException('An item in your bag is no longer available');
      const qty = Math.floor(Number(ci.quantity));
      if (!Number.isFinite(qty) || qty < 1) throw new BadRequestException('Invalid item quantity');
      const stock = variant.product.inventory?.quantity ?? 0;
      if (qty > stock) throw new BadRequestException(`${variant.product.name} (${variant.size}) only has ${stock} left`);
      const unitPrice = Number(variant.price ?? variant.product.price);
      subtotal += unitPrice * qty;
      resolvedItems.push({ productId: variant.productId, variantId: variant.id, name: variant.product.name, sku: variant.sku, size: variant.size, image: variant.product.images[0]?.url || null, unitPrice, quantity: qty, totalPrice: unitPrice * qty });
    }

    let discountTotal = 0;
    let freeShipping = false;
    let appliedCode: string | null = null;
    if (couponCode) {
      const coupon = await this.prisma.coupon.findUnique({ where: { code: String(couponCode).toUpperCase().trim() } });
      const now = new Date();
      if (coupon && coupon.isActive && !(coupon.expiresAt && coupon.expiresAt < now) && !(coupon.startsAt && coupon.startsAt > now) && (!coupon.usageLimit || coupon.usedCount < coupon.usageLimit) && (!coupon.minOrderValue || subtotal >= Number(coupon.minOrderValue))) {
        appliedCode = coupon.code;
        if (coupon.type === 'PERCENTAGE') discountTotal = Math.round((subtotal * Number(coupon.value)) / 100);
        else if (coupon.type === 'FIXED') discountTotal = Number(coupon.value);
        else freeShipping = true;
        if (coupon.maxDiscount) discountTotal = Math.min(discountTotal, Number(coupon.maxDiscount));
        discountTotal = Math.min(discountTotal, subtotal);
      }
    }

    const settings = await this.prisma.setting.findMany();
    const settingMap = Object.fromEntries(settings.map((s) => [s.key, s.value]));
    const threshold = Number(settingMap.free_shipping_threshold || 15000);
    const flatRate = Number(settingMap.shipping_flat_rate || 1200);
    const shippingTotal = freeShipping || subtotal >= threshold ? 0 : flatRate;
    const grandTotal = subtotal - discountTotal + shippingTotal;

    let addressText = '';
    let addressId: string | null = null;
    if (shippingAddressId && user?.sub) {
      const addr = await this.prisma.address.findFirst({ where: { id: shippingAddressId, userId: user.sub } });
      if (!addr) throw new BadRequestException('Selected address not found');
      addressId = addr.id;
      addressText = `${addr.fullName}\n${addr.line1}${addr.line2 ? ', ' + addr.line2 : ''}\n${addr.city}, ${addr.state} ${addr.postalCode}\n${addr.country}\n${addr.phone}`;
    } else {
      const a = shippingAddress;
      if (!a.fullName || !a.phone || !a.line1 || !a.city) throw new BadRequestException('Please complete the shipping address');
      addressText = `${a.fullName}\n${a.line1}${a.line2 ? ', ' + a.line2 : ''}\n${a.city}, ${a.state || ''} ${a.postalCode || ''}\n${a.country || 'Pakistan'}\n${a.phone}`;
    }

    const year = new Date().getFullYear();
    const count = await this.prisma.order.count();
    const orderNumber = `AL-${year}-${1000 + count + 1}-${Math.floor(Math.random() * 900 + 100)}`;

    const order = await this.prisma.$transaction(async (tx) => {
      for (const it of resolvedItems) {
        const inv = await tx.inventory.findUnique({ where: { productId: it.productId } });
        if (inv) await tx.inventory.update({ where: { productId: it.productId }, data: { quantity: { decrement: it.quantity }, movements: { create: { type: 'SALE', quantity: -it.quantity, note: `Order ${orderNumber}` } } } });
      }
      if (appliedCode) await tx.coupon.update({ where: { code: appliedCode }, data: { usedCount: { increment: 1 } } });
      const created = await tx.order.create({
        data: {
          orderNumber, userId: user?.sub || null, guestEmail: user?.sub ? null : email, guestPhone: shippingAddress?.phone || null,
          status: paymentMethod === 'CARD' ? 'CONFIRMED' : 'PENDING', paymentStatus: paymentMethod === 'CARD' ? 'PAID' : 'PENDING', paymentMethod,
          subtotal, discountTotal, shippingTotal, taxTotal: 0, grandTotal, couponCode: appliedCode,
          shippingAddress: addressText, shippingAddressId: addressId, customerNote: body.customerNote || null,
          items: { create: resolvedItems },
          statusHistory: { create: { status: 'PENDING', note: 'Order placed' } },
          payment: { create: { method: paymentMethod, status: paymentMethod === 'CARD' ? 'PAID' : 'PENDING', amount: grandTotal, provider: paymentMethod === 'COD' ? 'cash' : 'mock', transactionId: paymentMethod === 'CARD' ? `TXN-${Date.now()}` : null, cardLast4: paymentMethod === 'CARD' ? String(body.cardLast4 || '4242').slice(-4) : null, paidAt: paymentMethod === 'CARD' ? new Date() : null } },
        },
        include: orderInclude,
      });
      if (cartId) await tx.cartItem.deleteMany({ where: { cartId } });
      return created;
    });

    return { data: order };
  }

  @Get()
  async myOrders(@CurrentUser() user: any) {
    return this.prisma.order.findMany({ where: { userId: user.sub }, include: orderInclude, orderBy: { createdAt: 'desc' } });
  }

  @Get(':id')
  async order(@CurrentUser() user: any, @Param('id') id: string) {
    const order = await this.prisma.order.findFirst({ where: { OR: [{ id }, { orderNumber: id }] }, include: orderInclude });
    if (!order) throw new NotFoundException('Order not found');
    if (user.role === 'CUSTOMER' && order.userId !== user.sub) throw new NotFoundException('Order not found');
    return { data: order };
  }

  @Public()
  @Get('track/:orderNumber')
  async track(@Param('orderNumber') orderNumber: string) {
    const order = await this.prisma.order.findUnique({ where: { orderNumber }, include: { items: true, shipment: { include: { events: { orderBy: { createdAt: 'asc' } } } }, statusHistory: { orderBy: { createdAt: 'asc' } } } });
    if (!order) throw new NotFoundException('No order found with that number');
    return { data: { orderNumber: order.orderNumber, status: order.status, paymentStatus: order.paymentStatus, createdAt: order.createdAt, grandTotal: order.grandTotal, items: order.items.map((i) => ({ name: i.name, size: i.size, quantity: i.quantity, image: i.image })), shipment: order.shipment, statusHistory: order.statusHistory } };
  }

  @Post(':id/returns')
  async requestReturn(@CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const order = await this.prisma.order.findFirst({ where: { id, userId: user.sub } });
    if (!order) throw new NotFoundException('Order not found');
    if (!['DELIVERED', 'SHIPPED'].includes(order.status)) throw new BadRequestException('Only delivered or shipped orders can be returned');
    if (!body.reason) throw new BadRequestException('Please select a reason for the return');
    const existing = await this.prisma.returnRequest.findFirst({ where: { orderId: id, status: { in: ['REQUESTED', 'APPROVED', 'RECEIVED'] } } });
    if (existing) throw new BadRequestException('A return request is already open for this order');
    const count = await this.prisma.returnRequest.count();
    return this.prisma.returnRequest.create({ data: { returnNumber: `RET-${2000 + count + 1}`, orderId: id, userId: user.sub, reason: body.reason, description: body.description || null } });
  }
}

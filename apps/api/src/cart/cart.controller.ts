import { Body, Controller, Delete, Get, Param, Patch, Post, Req, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Public } from '../common/auth.guard';
import { CurrentUser } from '../common/user.decorator';

@Controller('cart')
export class CartController {
  constructor(private prisma: PrismaService) {}

  private async getOrCreate(req: any, user: any) {
    if (user?.sub) {
      const existing = await this.prisma.cart.findUnique({ where: { userId: user.sub } });
      if (existing) return existing;
      return this.prisma.cart.create({ data: { userId: user.sub } });
    }
    const sessionId = (req.headers['x-cart-session'] as string) || '';
    if (!sessionId) throw new BadRequestException('Missing cart session');
    const existing = await this.prisma.cart.findUnique({ where: { sessionId } });
    if (existing) return existing;
    return this.prisma.cart.create({ data: { sessionId } });
  }

  private async shape(cart: any) {
    if (!cart) return { items: [], subtotal: 0, count: 0 };
    const items = await this.prisma.cartItem.findMany({
      where: { cartId: cart.id },
      include: { product: { include: { images: { orderBy: { sortOrder: 'asc' } }, inventory: true } }, variant: true },
      orderBy: { id: 'asc' },
    });
    const mapped = items.map((i) => {
      const unitPrice = Number(i.variant.price ?? i.product.price);
      return {
        id: i.id, productId: i.productId, variantId: i.variantId, slug: i.product.slug, name: i.product.name, image: i.product.images[0]?.url || null,
        size: i.variant.size, sku: i.variant.sku, quantity: i.quantity, unitPrice, total: unitPrice * i.quantity,
        stock: i.product.inventory?.quantity ?? 0,
      };
    });
    const subtotal = mapped.reduce((s, i) => s + i.total, 0);
    return { id: cart.id, items: mapped, subtotal, count: mapped.reduce((s, i) => s + i.quantity, 0) };
  }

  @Public()
  @Get()
  async get(@Req() req: any, @CurrentUser() user: any) {
    const cart = await this.getOrCreate(req, user);
    return this.shape(cart);
  }

  @Public()
  @Post('items')
  async add(@Req() req: any, @CurrentUser() user: any, @Body() body: any) {
    const { variantId, quantity = 1 } = body || {};
    if (!variantId) throw new BadRequestException('Please select a size');
    const variant = await this.prisma.productVariant.findUnique({ where: { id: variantId }, include: { product: { include: { inventory: true } } } });
    if (!variant || !variant.isActive || variant.product.status !== 'ACTIVE') throw new BadRequestException('This item is no longer available');
    const stock = variant.product.inventory?.quantity ?? 0;
    if (stock < quantity) throw new BadRequestException(stock === 0 ? 'This size is sold out' : `Only ${stock} left in stock`);
    const cart = await this.getOrCreate(req, user);
    const existing = await this.prisma.cartItem.findUnique({ where: { cartId_variantId: { cartId: cart.id, variantId } } });
    const newQty = (existing?.quantity || 0) + Number(quantity);
    if (newQty > stock) throw new BadRequestException(`Only ${stock} available`);
    if (existing) await this.prisma.cartItem.update({ where: { id: existing.id }, data: { quantity: newQty } });
    else await this.prisma.cartItem.create({ data: { cartId: cart.id, productId: variant.productId, variantId, quantity: Number(quantity) } });
    return this.shape(cart);
  }

  @Public()
  @Patch('items/:id')
  async update(@Req() req: any, @CurrentUser() user: any, @Param('id') id: string, @Body() body: any) {
    const cart = await this.getOrCreate(req, user);
    const item = await this.prisma.cartItem.findFirst({ where: { id, cartId: cart.id }, include: { product: { include: { inventory: true } } } });
    if (!item) throw new NotFoundException('Cart item not found');
    const qty = Number(body.quantity);
    if (qty < 1) { await this.prisma.cartItem.delete({ where: { id } }); return this.shape(cart); }
    const stock = item.product.inventory?.quantity ?? 0;
    if (qty > stock) throw new BadRequestException(`Only ${stock} available`);
    await this.prisma.cartItem.update({ where: { id }, data: { quantity: qty } });
    return this.shape(cart);
  }

  @Public()
  @Delete('items/:id')
  async remove(@Req() req: any, @CurrentUser() user: any, @Param('id') id: string) {
    const cart = await this.getOrCreate(req, user);
    await this.prisma.cartItem.deleteMany({ where: { id, cartId: cart.id } });
    return this.shape(cart);
  }

  @Public()
  @Delete()
  async clear(@Req() req: any, @CurrentUser() user: any) {
    const cart = await this.getOrCreate(req, user);
    await this.prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
    return this.shape(cart);
  }
}

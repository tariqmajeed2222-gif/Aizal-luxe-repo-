import { Body, Controller, Get, Patch, Post, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { Public, AuthGuard } from '../common/auth.guard';
import { CurrentUser } from '../common/user.decorator';

@Controller('auth')
export class AuthController {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  private sign(user: { id: string; email: string; role: string; firstName: string; lastName: string }) {
    return this.jwt.sign({ sub: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName });
  }

  @Public()
  @Post('register')
  async register(@Body() body: any) {
    const { email, password, firstName, lastName, phone } = body || {};
    if (!email || !password || !firstName || !lastName) throw new BadRequestException('Name, email and password are required');
    if (password.length < 8) throw new BadRequestException('Password must be at least 8 characters');
    const existing = await this.prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (existing) throw new BadRequestException('An account with this email already exists');
    const user = await this.prisma.user.create({
      data: { email: email.toLowerCase().trim(), passwordHash: await bcrypt.hash(password, 10), firstName: firstName.trim(), lastName: lastName.trim(), phone: phone || null, role: 'CUSTOMER' },
    });
    return { token: this.sign(user), user: this.safe(user) };
  }

  @Public()
  @Post('login')
  async login(@Body() body: any) {
    const { email, password } = body || {};
    const user = await this.prisma.user.findUnique({ where: { email: (email || '').toLowerCase().trim() } });
    if (!user || !user.isActive || !(await bcrypt.compare(password || '', user.passwordHash))) throw new UnauthorizedException('Invalid email or password');
    return { token: this.sign(user), user: this.safe(user) };
  }

  @Get('me')
  async me(@CurrentUser() current: any) {
    const user = await this.prisma.user.findUnique({ where: { id: current.sub }, include: { addresses: true } });
    if (!user) throw new UnauthorizedException();
    return { user: this.safe(user), addresses: user.addresses };
  }

  @Patch('profile')
  async updateProfile(@CurrentUser() current: any, @Body() body: any) {
    const data: any = {};
    for (const k of ['firstName', 'lastName', 'phone']) if (body[k] !== undefined) data[k] = body[k];
    const user = await this.prisma.user.update({ where: { id: current.sub }, data });
    return { user: this.safe(user) };
  }

  @Post('change-password')
  async changePassword(@CurrentUser() current: any, @Body() body: any) {
    const user = await this.prisma.user.findUnique({ where: { id: current.sub } });
    if (!user || !(await bcrypt.compare(body.currentPassword || '', user.passwordHash))) throw new BadRequestException('Current password is incorrect');
    if (!body.newPassword || body.newPassword.length < 8) throw new BadRequestException('New password must be at least 8 characters');
    await this.prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(body.newPassword, 10) } });
    return { success: true };
  }

  private safe(user: any) {
    const { passwordHash, ...rest } = user;
    return rest;
  }
}

import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateOrderDto,
  ListOrderQueryDto,
  OrderStatusValue,
} from './dto/order.dto';

// 状态机：合法的下一态
const NEXT_STATUS: Record<string, string[]> = {
  PENDING_PAYMENT: ['PREPARING', 'CANCELLED'],
  PREPARING: ['READY', 'DELIVERING', 'CANCELLED'],
  READY: ['COMPLETED'],
  DELIVERING: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: [],
};

function deserializeOrder(o: any) {
  return {
    ...o,
    address: o.address ? safeParse(o.address, null) : null,
    items: (o.items ?? []).map((it: any) => ({
      ...it,
      spec: safeParse(it.spec, {} as Record<string, string[]>),
    })),
  };
}
function safeParse<T>(value: unknown, fallback: T): T {
  if (typeof value !== 'string') return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  /**
   * 下单：服务端二次计价（绝不信任前端传来的价格）
   */
  async create(userId: string, dto: CreateOrderDto) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds }, active: true },
    });
    const map = new Map(products.map((p) => [p.id, p]));

    let total = 0;
    const itemsCreate: Prisma.OrderItemCreateWithoutOrderInput[] = [];
    for (const it of dto.items) {
      const p = map.get(it.productId);
      if (!p) throw new BadRequestException(`商品已下架: ${it.productId}`);
      const specDelta = computeSpecDelta(p.specs, it.spec ?? {});
      const unitPrice = p.price + specDelta;
      const subtotal = unitPrice * it.quantity;
      total += subtotal;
      itemsCreate.push({
        product: { connect: { id: p.id } },
        name: p.name,
        unitPrice,
        quantity: it.quantity,
        spec: JSON.stringify(it.spec ?? {}),
        subtotal,
      });
    }

    const order = await this.prisma.order.create({
      data: {
        userId,
        fulfillment: dto.fulfillment,
        status: 'PENDING_PAYMENT',
        total,
        remark: dto.remark,
        address: dto.address ? JSON.stringify(dto.address) : null,
        items: { create: itemsCreate },
      },
      include: { items: true },
    });

    return deserializeOrder(order);
  }

  /** MVP 模拟支付：直接把订单从 PENDING_PAYMENT 推进到 PREPARING */
  async mockPay(userId: string, id: string) {
    const order = await this.requireOwn(id, userId);
    if (order.status !== 'PENDING_PAYMENT') {
      throw new BadRequestException('订单状态不可支付');
    }
    return this.prisma.order
      .update({
        where: { id },
        data: { status: 'PREPARING', paidAt: new Date() },
        include: { items: true },
      })
      .then(deserializeOrder);
  }

  async cancel(userId: string, id: string) {
    const order = await this.requireOwn(id, userId);
    if (order.status !== 'PENDING_PAYMENT') {
      throw new BadRequestException('已支付订单请联系商家');
    }
    return this.prisma.order
      .update({
        where: { id },
        data: { status: 'CANCELLED' },
        include: { items: true },
      })
      .then(deserializeOrder);
  }

  async listForUser(userId: string, q: ListOrderQueryDto) {
    return this.listInternal({ ...q, userId });
  }

  async listAll(q: ListOrderQueryDto) {
    return this.listInternal(q);
  }

  private async listInternal(q: ListOrderQueryDto & { userId?: string }) {
    const page = Math.max(1, Number(q.page) || 1);
    const pageSize = Math.min(100, Math.max(1, Number(q.pageSize) || 20));
    const where: Prisma.OrderWhereInput = {};
    if (q.userId) where.userId = q.userId;
    if (q.status) where.status = q.status;
    if (q.from || q.to) {
      where.createdAt = {};
      if (q.from) (where.createdAt as any).gte = new Date(q.from);
      if (q.to) (where.createdAt as any).lte = new Date(q.to);
    }

    const [total, items] = await this.prisma.$transaction([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: { items: true },
      }),
    ]);
    return { total, page, pageSize, items: items.map(deserializeOrder) };
  }

  async getForUser(userId: string, id: string) {
    const order = await this.requireOwn(id, userId);
    return deserializeOrder(order);
  }

  async getAny(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true, user: true },
    });
    if (!order) throw new NotFoundException('订单不存在');
    return deserializeOrder(order);
  }

  /** 商家更新订单状态 */
  async updateStatus(id: string, next: OrderStatusValue) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('订单不存在');
    const allowed = NEXT_STATUS[order.status] ?? [];
    if (!allowed.includes(next)) {
      throw new BadRequestException(`非法状态转换: ${order.status} → ${next}`);
    }
    return this.prisma.order
      .update({
        where: { id },
        data: { status: next },
        include: { items: true },
      })
      .then(deserializeOrder);
  }

  /** 营收统计：按 day/week/month 维度返回当期数据 */
  async stats(range: 'day' | 'week' | 'month') {
    const now = new Date();
    const start = new Date(now);
    if (range === 'day') start.setHours(0, 0, 0, 0);
    if (range === 'week') {
      const day = start.getDay() || 7;
      start.setDate(start.getDate() - day + 1);
      start.setHours(0, 0, 0, 0);
    }
    if (range === 'month') {
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
    }
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: { gte: start },
        status: { notIn: ['CANCELLED', 'PENDING_PAYMENT'] },
      },
      select: { total: true, createdAt: true },
    });
    return {
      range,
      from: start.toISOString(),
      to: now.toISOString(),
      orderCount: orders.length,
      revenue: orders.reduce((s, o) => s + o.total, 0),
    };
  }

  private async requireOwn(id: string, userId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) throw new NotFoundException('订单不存在');
    if (order.userId !== userId) throw new ForbiddenException('无权访问该订单');
    return order;
  }
}

/** 根据规格选择计算价格差 */
function computeSpecDelta(specsJson: string, selection: Record<string, string[]>) {
  let delta = 0;
  let specs: Array<{
    name: string;
    options: Array<{ label: string; priceDelta?: number }>;
  }>;
  try {
    specs = JSON.parse(specsJson);
  } catch {
    return 0;
  }
  for (const group of specs) {
    const picked = selection[group.name] ?? [];
    for (const opt of group.options) {
      if (picked.includes(opt.label) && opt.priceDelta) delta += opt.priceDelta;
    }
  }
  return delta;
}
